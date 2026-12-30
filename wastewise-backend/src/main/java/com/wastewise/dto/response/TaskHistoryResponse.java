package com.wastewise.dto.response;

import java.time.LocalDateTime;

public record TaskHistoryResponse(
    Long id,
    String previousStatus,
    String newStatus,
    String changedByName,
    String notes,
    LocalDateTime changedAt
) {}
