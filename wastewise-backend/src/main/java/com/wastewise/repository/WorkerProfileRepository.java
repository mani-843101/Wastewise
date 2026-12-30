package com.wastewise.repository;

import com.wastewise.entity.WorkerProfile;
import com.wastewise.entity.enums.WorkerAvailability;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkerProfileRepository extends JpaRepository<WorkerProfile, Long> {
    Optional<WorkerProfile> findByUserId(Long userId);
    boolean existsByEmployeeCode(String employeeCode);
    List<WorkerProfile> findByAvailabilityNot(WorkerAvailability availability);
    List<WorkerProfile> findByUserActiveTrue();
}
