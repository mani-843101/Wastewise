package com.wastewise.dto.response;

import com.wastewise.entity.enums.WorkerAvailability;
import java.util.List;

public record WorkerDashboardResponse(
    long assignedTasks,
    long pendingTasks,
    long inProgressTasks,
    long completedTasks,
    WorkerAvailability availability,
    List<CollectionTaskResponse> activeTasks
) {}
