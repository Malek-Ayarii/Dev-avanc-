package com.medical.appointment.controller;

import com.medical.appointment.dto.AppointmentStats;
import com.medical.appointment.dto.BookingRequest;
import com.medical.appointment.entity.Appointment;
import com.medical.appointment.security.AuthUser;
import com.medical.appointment.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService service;

    public AppointmentController(AppointmentService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Mono<Appointment> book(@AuthenticationPrincipal AuthUser user,
                                  @Valid @RequestBody BookingRequest request,
                                  @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        return service.book(user, request, authorization);
    }

    @GetMapping("/me")
    public Flux<Appointment> mine(@AuthenticationPrincipal AuthUser user) {
        return service.myAppointments(user);
    }

    @GetMapping("/me/stats")
    public Mono<AppointmentStats> stats(@AuthenticationPrincipal AuthUser user) {
        return service.stats(user);
    }

    @GetMapping("/{id}")
    public Mono<Appointment> one(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return service.getOne(user, id);
    }

    @PatchMapping("/{id}/cancel")
    public Mono<Appointment> cancel(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return service.cancel(user, id);
    }

    @PatchMapping("/{id}/complete")
    public Mono<Appointment> complete(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return service.complete(user, id);
    }
}
