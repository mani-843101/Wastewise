package com.wastewise.dto.response;

public record WasteCategoryResponse(
    Long id,
    String name,
    String description,
    int baseHealthRiskScore
) {}
