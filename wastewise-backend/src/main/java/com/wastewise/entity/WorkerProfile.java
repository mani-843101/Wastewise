package com.wastewise.entity;

import com.wastewise.entity.enums.WorkerAvailability;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "worker_profiles", indexes = {
    @Index(name = "idx_worker_availability", columnList = "availability"),
    @Index(name = "idx_worker_service_area", columnList = "service_area")
})
public class WorkerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "employee_code", nullable = false, unique = true, length = 40)
    private String employeeCode;

    @Column(name = "service_area", nullable = false, length = 100)
    private String serviceArea;

    @Column(name = "current_lat", precision = 10, scale = 7)
    private BigDecimal currentLat;

    @Column(name = "current_lng", precision = 10, scale = 7)
    private BigDecimal currentLng;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private WorkerAvailability availability = WorkerAvailability.AVAILABLE;

    @Column(name = "active_task_count", nullable = false)
    private int activeTaskCount = 0;

    @Column(name = "completed_task_count", nullable = false)
    private int completedTaskCount = 0;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getEmployeeCode() { return employeeCode; }
    public void setEmployeeCode(String employeeCode) { this.employeeCode = employeeCode; }

    public String getServiceArea() { return serviceArea; }
    public void setServiceArea(String serviceArea) { this.serviceArea = serviceArea; }

    public BigDecimal getCurrentLat() { return currentLat; }
    public void setCurrentLat(BigDecimal currentLat) { this.currentLat = currentLat; }

    public BigDecimal getCurrentLng() { return currentLng; }
    public void setCurrentLng(BigDecimal currentLng) { this.currentLng = currentLng; }

    public WorkerAvailability getAvailability() { return availability; }
    public void setAvailability(WorkerAvailability availability) { this.availability = availability; }

    public int getActiveTaskCount() { return activeTaskCount; }
    public void setActiveTaskCount(int activeTaskCount) { this.activeTaskCount = activeTaskCount; }

    public int getCompletedTaskCount() { return completedTaskCount; }
    public void setCompletedTaskCount(int completedTaskCount) { this.completedTaskCount = completedTaskCount; }
}
