package com.wastewise.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record CreateWorkerRequest(
    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 120)
    String fullName,

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email address")
    String email,

    @NotBlank(message = "Password is required")
    @Size(min = 6, max = 64)
    String password,

    @Size(max = 20)
    String phone,

    @NotBlank(message = "Employee code is required")
    @Size(max = 40)
    String employeeCode,

    @NotBlank(message = "Service area is required")
    @Size(max = 100)
    String serviceArea,

    BigDecimal currentLat,
    BigDecimal currentLng
) {}
