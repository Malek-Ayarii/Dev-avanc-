package com.medical.auth.security;

/** Authenticated principal extracted from a validated JWT. */
public record AuthUser(Long id, String email, String role, String name) {
}
