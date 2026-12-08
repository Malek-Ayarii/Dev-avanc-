package com.medical.doctor.security;

public record AuthUser(Long id, String email, String role, String name) {
}
