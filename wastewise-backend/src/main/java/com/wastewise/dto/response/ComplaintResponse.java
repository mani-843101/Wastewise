package com.wastewise.dto.response;

import com.wastewise.entity.enums.ComplaintStatus;
import com.wastewise.entity.enums.PriorityLevel;
import com.wastewise.entity.enums.WasteQuantity;
import java.time.LocalDateTime;
import java.util.List;

public record ComplaintResponse(
    Long id,
    String ticketNumber,
    String title,
    String description,
    String categoryName,
    Long categoryId,
    WasteQuantity wasteQuantity,
    ComplaintStatus status,
    int priorityScore,
    PriorityLevel priorityLevel,
    String rejectionReason,
    String citizenName,
    String citizenPhone,
    LocationResponse location,
    List<ComplaintImageResponse> images,
    CollectionTaskResponse task,
    FeedbackResponse feedback,
    LocalDateTime createdAt,
    LocalDateTime updatedAt,
    LocalDateTime resolvedAt
) {}
