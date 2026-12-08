package com.medical.auth.dto;

import com.medical.auth.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank String firstName,
        @NotBlank String lastName,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 6, message = "doit contenir au moins 6 caractères") String password,
        String phone,
        @NotNull Role role,
        /* doctor-only fields, forwarded to doctor-service through the user.registered event */
        String specialty,
        String city) {
}
