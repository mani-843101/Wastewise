package com.wastewise.dto.request;

import jakarta.validation.constraints.NotNull;

public record AssignTaskRequest(
    @NotNull(message = "Complaint ID is required")
    Long complaintId,

    @NotNull(message = "Worker ID is required")
    Long workerId,

    String notes
) {}
