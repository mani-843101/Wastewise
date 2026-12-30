package com.wastewise.dto.response;

import com.wastewise.entity.enums.WorkerAvailability;

public record WorkerRecommendationResponse(
    Long workerProfileId,
    String fullName,
    String employeeCode,
    String serviceArea,
    WorkerAvailability availability,
    int activeTaskCount,
    double distanceKm,
    boolean serviceAreaMatch,
    double recommendationScore
) {}
