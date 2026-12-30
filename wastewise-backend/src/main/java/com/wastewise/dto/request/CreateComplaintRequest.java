package com.wastewise.dto.request;

import com.wastewise.entity.enums.WasteQuantity;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record CreateComplaintRequest(
    @NotNull(message = "Waste category is required")
    Long categoryId,

    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 150, message = "Title must be between 5 and 150 characters")
    String title,

    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 2000, message = "Description must be between 10 and 2000 characters")
    String description,

    @NotNull(message = "Waste quantity is required")
    WasteQuantity wasteQuantity,

    @NotBlank(message = "Address is required")
    @Size(max = 255)
    String addressLine,

    @NotBlank(message = "Area name is required")
    @Size(max = 100)
    String areaName,

    @Size(max = 100)
    String city,

    @Size(max = 20)
    String postalCode,

    @NotNull(message = "Latitude is required")
    @DecimalMin(value = "-90.0", message = "Invalid latitude")
    @DecimalMax(value = "90.0", message = "Invalid latitude")
    BigDecimal latitude,

    @NotNull(message = "Longitude is required")
    @DecimalMin(value = "-180.0", message = "Invalid longitude")
    @DecimalMax(value = "180.0", message = "Invalid longitude")
    BigDecimal longitude,

    boolean sensitiveZone
) {}
