package com.wastewise.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record OverridePriorityRequest(
    @Min(value = 0, message = "Score must be at least 0")
    @Max(value = 100, message = "Score must not exceed 100")
    int newScore,

    @NotBlank(message = "Override reason is mandatory")
    String reason
) {}
