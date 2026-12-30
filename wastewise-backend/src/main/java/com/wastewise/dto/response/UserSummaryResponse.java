package com.wastewise.dto.response;

import com.wastewise.entity.enums.Role;

public record UserSummaryResponse(
    Long id,
    String email,
    String fullName,
    String phone,
    Role role,
    boolean active
) {}
