package com.wastewise.service;

import com.wastewise.dto.request.ForgotPasswordRequest;
import com.wastewise.dto.request.LoginRequest;
import com.wastewise.dto.request.RegisterCitizenRequest;
import com.wastewise.dto.request.ResetPasswordRequest;
import com.wastewise.dto.response.AuthResponse;
import com.wastewise.dto.response.MessageResponse;
import com.wastewise.dto.response.UserSummaryResponse;
import com.wastewise.entity.CitizenProfile;
import com.wastewise.entity.User;
import com.wastewise.entity.enums.Role;
import com.wastewise.exception.BadRequestException;
import com.wastewise.exception.ResourceNotFoundException;
import com.wastewise.mapper.UserMapper;
import com.wastewise.repository.CitizenProfileRepository;
import com.wastewise.repository.UserRepository;
import com.wastewise.security.JwtTokenProvider;
import com.wastewise.security.UserPrincipal;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final CitizenProfileRepository citizenProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserMapper userMapper;

    public AuthService(
            UserRepository userRepository,
            CitizenProfileRepository citizenProfileRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtTokenProvider jwtTokenProvider,
            UserMapper userMapper
    ) {
        this.userRepository = userRepository;
        this.citizenProfileRepository = citizenProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.userMapper = userMapper;
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim(), request.password())
        );

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String token = jwtTokenProvider.generateToken(principal);
        return new AuthResponse(token, "Bearer", userMapper.toSummary(user));
    }

    @Transactional
    public AuthResponse registerCitizen(RegisterCitizenRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BadRequestException("An account with this email already exists");
        }

        User user = new User();
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone() != null ? request.phone().trim() : null);
        user.setRole(Role.CITIZEN);
        user.setActive(true);
        User savedUser = userRepository.save(user);

        CitizenProfile profile = new CitizenProfile();
        profile.setUser(savedUser);
        profile.setAddress(request.address() != null ? request.address().trim() : null);
        profile.setWardArea(request.wardArea() != null ? request.wardArea().trim() : null);
        citizenProfileRepository.save(profile);

        UserPrincipal principal = new UserPrincipal(savedUser);
        String token = jwtTokenProvider.generateToken(principal);
        return new AuthResponse(token, "Bearer", userMapper.toSummary(savedUser));
    }

    @Transactional
    public MessageResponse forgotPassword(ForgotPasswordRequest request) {
        userRepository.findByEmailIgnoreCase(request.email().trim()).ifPresent(user -> {
            String token = UUID.randomUUID().toString();
            user.setResetToken(token);
            user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(30));
            userRepository.save(user);
            log.info("Password reset token generated for {} -> {}", user.getEmail(), token);
        });
        return new MessageResponse("If an account exists for that email, a password reset link has been issued.");
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByResetToken(request.token().trim())
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset token"));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Reset token has expired");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);

        return new MessageResponse("Password has been reset successfully. You may now log in.");
    }

    @Transactional(readOnly = true)
    public UserSummaryResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return userMapper.toSummary(user);
    }
}
