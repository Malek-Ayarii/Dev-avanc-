package com.medical.auth.service;

import com.medical.auth.dto.*;
import com.medical.auth.entity.Role;
import com.medical.auth.entity.User;
import com.medical.auth.exception.ApiException;
import com.medical.auth.messaging.EventPublisher;
import com.medical.auth.messaging.UserRegisteredEvent;
import com.medical.auth.repository.UserRepository;
import com.medical.auth.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EventPublisher eventPublisher;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       JwtService jwtService, EventPublisher eventPublisher) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "Un compte existe déjà avec cette adresse e-mail");
        }
        if (req.role() == Role.DOCTOR && !StringUtils.hasText(req.specialty())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La spécialité est obligatoire pour un médecin");
        }
        User user = userRepository.save(new User(
                req.email().toLowerCase().trim(),
                passwordEncoder.encode(req.password()),
                req.firstName().trim(),
                req.lastName().trim(),
                req.phone(),
                req.role()));

        // Asynchronous communication: doctor-service creates the doctor profile,
        // notification-service sends a welcome notification.
        eventPublisher.publishUserRegistered(new UserRegisteredEvent(
                user.getId(), user.getEmail(), user.getFirstName(), user.getLastName(),
                user.getPhone(), user.getRole().name(), req.specialty(), req.city()));

        return toAuthResponse(user);
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .filter(u -> passwordEncoder.matches(req.password(), u.getPassword()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "E-mail ou mot de passe incorrect"));
        return toAuthResponse(user);
    }

    public UserResponse me(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .map(UserResponse::from)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }

    private AuthResponse toAuthResponse(User user) {
        return new AuthResponse(jwtService.generateToken(user), jwtService.getExpirationMs(), UserResponse.from(user));
    }
}
