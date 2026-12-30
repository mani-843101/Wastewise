package com.wastewise.entity;

import com.wastewise.entity.enums.PriorityLevel;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "priority_audits", indexes = {
    @Index(name = "idx_priority_audit_complaint", columnList = "complaint_id")
})
public class PriorityAudit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "complaint_id", nullable = false)
    private Complaint complaint;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "admin_user_id", nullable = false)
    private User adminUser;

    @Column(name = "previous_score", nullable = false)
    private int previousScore;

    @Column(name = "new_score", nullable = false)
    private int newScore;

    @Enumerated(EnumType.STRING)
    @Column(name = "previous_level", nullable = false, length = 20)
    private PriorityLevel previousLevel;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_level", nullable = false, length = 20)
    private PriorityLevel newLevel;

    @Column(nullable = false, length = 300)
    private String reason;

    @Column(name = "overridden_at", nullable = false, updatable = false)
    private LocalDateTime overriddenAt;

    @PrePersist
    protected void onCreate() {
        this.overriddenAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Complaint getComplaint() { return complaint; }
    public void setComplaint(Complaint complaint) { this.complaint = complaint; }

    public User getAdminUser() { return adminUser; }
    public void setAdminUser(User adminUser) { this.adminUser = adminUser; }

    public int getPreviousScore() { return previousScore; }
    public void setPreviousScore(int previousScore) { this.previousScore = previousScore; }

    public int getNewScore() { return newScore; }
    public void setNewScore(int newScore) { this.newScore = newScore; }

    public PriorityLevel getPreviousLevel() { return previousLevel; }
    public void setPreviousLevel(PriorityLevel previousLevel) { this.previousLevel = previousLevel; }

    public PriorityLevel getNewLevel() { return newLevel; }
    public void setNewLevel(PriorityLevel newLevel) { this.newLevel = newLevel; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public LocalDateTime getOverriddenAt() { return overriddenAt; }
    public void setOverriddenAt(LocalDateTime overriddenAt) { this.overriddenAt = overriddenAt; }
}
