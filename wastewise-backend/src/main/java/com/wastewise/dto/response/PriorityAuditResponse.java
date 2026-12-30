package com.wastewise.dto.response;

import com.wastewise.entity.enums.PriorityLevel;
import java.time.LocalDateTime;

public record PriorityAuditResponse(
    Long id,
    String adminName,
    int previousScore,
    int newScore,
    PriorityLevel previousLevel,
    PriorityLevel newLevel,
    String reason,
    LocalDateTime overriddenAt
) {}
