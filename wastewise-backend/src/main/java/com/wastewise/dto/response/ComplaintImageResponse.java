package com.wastewise.dto.response;

import com.wastewise.entity.enums.ImageType;
import java.time.LocalDateTime;

public record ComplaintImageResponse(
    Long id,
    String fileName,
    String imageUrl,
    ImageType imageType,
    LocalDateTime uploadedAt
) {}
