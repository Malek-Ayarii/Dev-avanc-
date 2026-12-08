package com.medical.auth.dto;

import com.medical.auth.entity.User;

public record UserResponse(Long id, String email, String firstName, String lastName, String phone, String role) {
    public static UserResponse from(User u) {
        return new UserResponse(u.getId(), u.getEmail(), u.getFirstName(), u.getLastName(), u.getPhone(), u.getRole().name());
    }
}
