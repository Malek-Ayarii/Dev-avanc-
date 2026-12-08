package com.medical.appointment.security;

public record AuthUser(Long id, String email, String role, String name) {
    public boolean isDoctor() {
        return "DOCTOR".equals(role);
    }
}
