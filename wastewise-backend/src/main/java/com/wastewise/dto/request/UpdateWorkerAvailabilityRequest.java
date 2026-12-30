package com.wastewise.dto.request;

import com.wastewise.entity.enums.WorkerAvailability;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record UpdateWorkerAvailabilityRequest(
    @NotNull(message = "Availability status is required")
    WorkerAvailability availability,
    BigDecimal currentLat,
    BigDecimal currentLng
) {}
