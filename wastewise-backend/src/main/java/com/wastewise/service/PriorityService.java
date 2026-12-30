package com.wastewise.service;

import com.wastewise.entity.Complaint;
import com.wastewise.entity.PriorityAudit;
import com.wastewise.entity.User;
import com.wastewise.entity.enums.PriorityLevel;
import com.wastewise.entity.enums.WasteQuantity;
import com.wastewise.exception.BadRequestException;
import com.wastewise.repository.PriorityAuditRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PriorityService {

    private final PriorityAuditRepository priorityAuditRepository;

    public PriorityService(PriorityAuditRepository priorityAuditRepository) {
        this.priorityAuditRepository = priorityAuditRepository;
    }

    /**
     * Rule-based priority calculation (0-100):
     * - Waste quantity: up to 30 pts
     * - Public health risk: up to 30 pts
     * - Waiting time: up to 20 pts
     * - Location importance: up to 20 pts
     */
    public void calculateAndApplyPriority(Complaint complaint) {
        int quantityScore = scoreQuantity(complaint.getWasteQuantity());
        int healthRiskScore = Math.min(30, Math.max(0, complaint.getCategory().getBaseHealthRiskScore()));
        int waitingScore = scoreWaitingTime(complaint.getCreatedAt());
        int locationScore = complaint.getLocation().isSensitiveZone() ? 20 : 10;

        int total = Math.min(100, quantityScore + healthRiskScore + waitingScore + locationScore);
        complaint.setPriorityScore(total);
        complaint.setPriorityLevel(classify(total));
    }

    @Transactional
    public PriorityAudit overridePriority(Complaint complaint, User admin, int newScore, String reason) {
        if (newScore < 0 || newScore > 100) {
            throw new BadRequestException("Priority score must be between 0 and 100");
        }
        if (reason == null || reason.isBlank()) {
            throw new BadRequestException("Override reason is mandatory");
        }

        PriorityAudit audit = new PriorityAudit();
        audit.setComplaint(complaint);
        audit.setAdminUser(admin);
        audit.setPreviousScore(complaint.getPriorityScore());
        audit.setPreviousLevel(complaint.getPriorityLevel());

        PriorityLevel newLevel = classify(newScore);
        audit.setNewScore(newScore);
        audit.setNewLevel(newLevel);
        audit.setReason(reason.trim());

        complaint.setPriorityScore(newScore);
        complaint.setPriorityLevel(newLevel);

        return priorityAuditRepository.save(audit);
    }

    @Transactional(readOnly = true)
    public List<PriorityAudit> getAuditHistory(Long complaintId) {
        return priorityAuditRepository.findByComplaintIdOrderByOverriddenAtDesc(complaintId);
    }

    public PriorityLevel classify(int score) {
        if (score >= 70) {
            return PriorityLevel.HIGH;
        }
        if (score >= 40) {
            return PriorityLevel.MEDIUM;
        }
        return PriorityLevel.LOW;
    }

    private int scoreQuantity(WasteQuantity quantity) {
        if (quantity == null) return 10;
        return switch (quantity) {
            case CRITICAL -> 30;
            case HIGH -> 24;
            case MEDIUM -> 16;
            case LOW -> 8;
        };
    }

    private int scoreWaitingTime(LocalDateTime createdAt) {
        LocalDateTime start = createdAt != null ? createdAt : LocalDateTime.now();
        long hours = Duration.between(start, LocalDateTime.now()).toHours();
        if (hours >= 72) return 20;
        if (hours >= 48) return 16;
        if (hours >= 24) return 12;
        if (hours >= 12) return 8;
        return 4;
    }
}
