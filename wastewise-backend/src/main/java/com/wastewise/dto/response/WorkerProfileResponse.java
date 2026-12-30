package com.wastewise.dto.response;

import com.wastewise.entity.enums.WorkerAvailability;
import java.math.BigDecimal;

public record WorkerProfileResponse(
    Long workerProfileId,
    Long userId,
    String fullName,
    String email,
    String phone,
    String employeeCode,
    String serviceArea,
    BigDecimal currentLat,
    BigDecimal currentLng,
    WorkerAvailability availability,
    int activeTaskCount,
    int completedTaskCount,
    boolean active
) {}
