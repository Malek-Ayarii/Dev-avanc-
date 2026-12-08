package com.medical.notification.security;

public record AuthUser(Long id, String email, String role, String name) {
}
