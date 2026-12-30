package com.wastewise.dto.response;

import com.wastewise.entity.enums.TaskStatus;
import java.time.LocalDateTime;
import java.util.List;

public record CollectionTaskResponse(
    Long id,
    Long complaintId,
    String ticketNumber,
    String complaintTitle,
    Long workerId,
    String workerName,
    String workerPhone,
    String employeeCode,
    TaskStatus status,
    String workerRemarks,
    LocalDateTime assignedAt,
    LocalDateTime acceptedAt,
    LocalDateTime startedAt,
    LocalDateTime completedAt,
    List<TaskHistoryResponse> history
) {}
