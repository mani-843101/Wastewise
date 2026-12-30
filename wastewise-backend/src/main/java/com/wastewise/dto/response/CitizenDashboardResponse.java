package com.wastewise.dto.response;

import java.util.List;

public record CitizenDashboardResponse(
    long totalComplaints,
    long pendingComplaints,
    long inProgressComplaints,
    long resolvedComplaints,
    List<ComplaintResponse> recentComplaints
) {}
