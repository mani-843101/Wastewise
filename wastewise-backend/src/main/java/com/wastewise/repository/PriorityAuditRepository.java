package com.wastewise.repository;

import com.wastewise.entity.PriorityAudit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PriorityAuditRepository extends JpaRepository<PriorityAudit, Long> {
    List<PriorityAudit> findByComplaintIdOrderByOverriddenAtDesc(Long complaintId);
}
