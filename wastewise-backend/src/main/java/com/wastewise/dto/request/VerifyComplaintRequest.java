package com.wastewise.dto.request;

public record VerifyComplaintRequest(
    boolean approved,
    String rejectionReason
) {}
