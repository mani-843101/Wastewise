package com.wastewise.dto.response;

import java.math.BigDecimal;

public record LocationResponse(
    Long id,
    String addressLine,
    String areaName,
    String city,
    String postalCode,
    BigDecimal latitude,
    BigDecimal longitude,
    boolean sensitiveZone
) {}
