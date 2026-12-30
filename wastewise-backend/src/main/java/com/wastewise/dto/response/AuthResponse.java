package com.wastewise.dto.response;

public record AuthResponse(
    String accessToken,
    String tokenType,
    UserSummaryResponse user
) {}
