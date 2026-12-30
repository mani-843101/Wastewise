package com.wastewise.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "waste_categories")
public class WasteCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String name;

    @Column(length = 300)
    private String description;

    @Column(name = "base_health_risk_score", nullable = false)
    private int baseHealthRiskScore = 10;

    @Column(nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public int getBaseHealthRiskScore() { return baseHealthRiskScore; }
    public void setBaseHealthRiskScore(int baseHealthRiskScore) { this.baseHealthRiskScore = baseHealthRiskScore; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
