package com.wastewise.service;

import com.wastewise.dto.request.CreateWorkerRequest;
import com.wastewise.dto.response.UserSummaryResponse;
import com.wastewise.dto.response.WorkerProfileResponse;
import com.wastewise.entity.User;
import com.wastewise.entity.WorkerProfile;
import com.wastewise.entity.enums.Role;
import com.wastewise.entity.enums.WorkerAvailability;
import com.wastewise.exception.BadRequestException;
import com.wastewise.exception.ResourceNotFoundException;
import com.wastewise.mapper.ComplaintMapper;
import com.wastewise.mapper.UserMapper;
import com.wastewise.repository.UserRepository;
import com.wastewise.repository.WorkerProfileRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final WorkerProfileRepository workerProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserMapper userMapper;
    private final ComplaintMapper complaintMapper;

    public AdminUserService(
            UserRepository userRepository,
            WorkerProfileRepository workerProfileRepository,
            PasswordEncoder passwordEncoder,
            UserMapper userMapper,
            ComplaintMapper complaintMapper
    ) {
        this.userRepository = userRepository;
        this.workerProfileRepository = workerProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.userMapper = userMapper;
        this.complaintMapper = complaintMapper;
    }

    @Transactional(readOnly = true)
    public Page<UserSummaryResponse> getCitizens(Pageable pageable) {
        return userRepository.findByRole(Role.CITIZEN, pageable).map(userMapper::toSummary);
    }

    @Transactional(readOnly = true)
    public List<WorkerProfileResponse> getAllWorkers() {
        return workerProfileRepository.findAll().stream()
                .map(complaintMapper::toWorkerResponse)
                .toList();
    }

    @Transactional
    public WorkerProfileResponse registerWorker(CreateWorkerRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BadRequestException("An account with this email already exists");
        }
        String code = request.employeeCode().trim().toUpperCase();
        if (workerProfileRepository.existsByEmployeeCode(code)) {
            throw new BadRequestException("Employee code already exists: " + code);
        }

        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone() != null ? request.phone().trim() : null);
        user.setRole(Role.WORKER);
        user.setActive(true);
        User savedUser = userRepository.save(user);

        WorkerProfile profile = new WorkerProfile();
        profile.setUser(savedUser);
        profile.setEmployeeCode(code);
        profile.setServiceArea(request.serviceArea().trim());
        profile.setCurrentLat(request.currentLat());
        profile.setCurrentLng(request.currentLng());
        profile.setAvailability(WorkerAvailability.AVAILABLE);
        WorkerProfile savedProfile = workerProfileRepository.save(profile);

        return complaintMapper.toWorkerResponse(savedProfile);
    }

    @Transactional
    public UserSummaryResponse toggleUserActive(Long userId, boolean active) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.getRole() == Role.ADMIN && !active) {
            throw new BadRequestException("Cannot deactivate an administrator account");
        }
        user.setActive(active);
        return userMapper.toSummary(userRepository.save(user));
    }
}
