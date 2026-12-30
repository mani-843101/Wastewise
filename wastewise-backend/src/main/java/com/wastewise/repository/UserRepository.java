package com.wastewise.repository;

import com.wastewise.entity.User;
import com.wastewise.entity.enums.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    Optional<User> findByResetToken(String resetToken);
    long countByRole(Role role);
    Page<User> findByRole(Role role, Pageable pageable);
    List<User> findByRoleAndActiveTrue(Role role);
}
