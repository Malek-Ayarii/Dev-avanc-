package com.medical.doctor.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record DoctorUpdateRequest(
        @NotBlank String specialty,
        String city,
        String address,
        String phone,
        String bio,
        @Min(0) Integer consultationFee,
        @Min(0) Integer yearsOfExperience,
        String languages) {
}
