package com.wastewise.dto.response;

import java.util.List;

public record AdminDashboardResponse(
    long totalCitizens,
    long registeredWorkers,
    long totalComplaints,
    long pendingComplaints,
    long resolvedComplaints,
    long activeCollectionTasks,
    List<ChartPointResponse> complaintsByMonth,
    List<ChartPointResponse> categoryDistribution,
    List<ChartPointResponse> statusDistribution,
    List<ChartPointResponse> workerPerformance,
    List<ChartPointResponse> areaWiseComplaints
) {}
