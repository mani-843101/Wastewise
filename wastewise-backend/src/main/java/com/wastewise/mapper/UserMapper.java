package com.wastewise.mapper;

import com.wastewise.dto.response.UserSummaryResponse;
import com.wastewise.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserSummaryResponse toSummary(User user) {
        return new UserSummaryResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getPhone(),
                user.getRole(),
                user.isActive()
        );
    }
}
