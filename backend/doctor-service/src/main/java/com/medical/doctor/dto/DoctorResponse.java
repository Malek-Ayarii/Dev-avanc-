package com.medical.doctor.dto;

import java.time.LocalDateTime;

public record DoctorResponse(
        Long id,
        String email,
        String firstName,
        String lastName,
        String fullName,
        String specialty,
        String city,
        String address,
        String phone,
        String bio,
        Integer consultationFee,
        Integer yearsOfExperience,
        String languages,
        Double rating,
        long availableSlots,
        LocalDateTime nextAvailable) {
}
