package com.medical.doctor.messaging;

public record UserRegisteredEvent(
        Long userId,
        String email,
        String firstName,
        String lastName,
        String phone,
        String role,
        String specialty,
        String city) {
}
