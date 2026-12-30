package com.wastewise.repository;

import com.wastewise.entity.Feedback;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    Optional<Feedback> findByComplaintId(Long complaintId);
    boolean existsByComplaintId(Long complaintId);
    Page<Feedback> findByCitizenIdOrderByCreatedAtDesc(Long citizenId, Pageable pageable);
}
