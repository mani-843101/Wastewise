package com.wastewise.dto.response;

import java.time.LocalDateTime;

public record FeedbackResponse(
    Long id,
    Long complaintId,
    String ticketNumber,
    int rating,
    String comments,
    LocalDateTime createdAt
) {}
