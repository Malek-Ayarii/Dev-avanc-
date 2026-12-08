package com.medical.appointment.service;

import com.medical.appointment.client.DoctorClient;
import com.medical.appointment.dto.AppointmentStats;
import com.medical.appointment.dto.BookingRequest;
import com.medical.appointment.entity.Appointment;
import com.medical.appointment.entity.AppointmentStatus;
import com.medical.appointment.exception.ApiException;
import com.medical.appointment.messaging.AppointmentEvent;
import com.medical.appointment.messaging.AppointmentEventPublisher;
import com.medical.appointment.repository.AppointmentRepository;
import com.medical.appointment.security.AuthUser;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AppointmentService {

    private static final Logger log = LoggerFactory.getLogger(AppointmentService.class);

    private final AppointmentRepository repository;
    private final DoctorClient doctorClient;
    private final AppointmentEventPublisher publisher;

    public AppointmentService(AppointmentRepository repository, DoctorClient doctorClient, AppointmentEventPublisher publisher) {
        this.repository = repository;
        this.doctorClient = doctorClient;
        this.publisher = publisher;
    }

    /**
     * 1. reserve the slot in doctor-service (synchronous, reactive WebClient call)
     * 2. persist the appointment (R2DBC)
     * 3. publish appointment.created (RabbitMQ) -> notification-service notifies patient and doctor
     * If persisting fails, the slot is released (compensation).
     */
    public Mono<Appointment> book(AuthUser patient, BookingRequest request, String bearerToken) {
        return doctorClient.reserveSlot(request.slotId(), bearerToken)
                .flatMap(slot -> {
                    Appointment a = new Appointment();
                    a.setSlotId(slot.slotId());
                    a.setDoctorId(slot.doctorId());
                    a.setDoctorEmail(slot.doctorEmail());
                    a.setDoctorName(slot.doctorName());
                    a.setSpecialty(slot.specialty());
                    a.setPatientId(patient.id());
                    a.setPatientEmail(patient.email());
                    a.setPatientName(patient.name());
                    a.setStartTime(slot.startTime());
                    a.setEndTime(slot.endTime());
                    a.setReason(request.reason());
                    a.setStatus(AppointmentStatus.CONFIRMED);
                    a.setCreatedAt(LocalDateTime.now());
                    return repository.save(a)
                            .onErrorResume(e -> {
                                log.error("Saving appointment failed, releasing slot {}", slot.slotId(), e);
                                return doctorClient.releaseSlot(slot.slotId(), bearerToken)
                                        .then(Mono.error(new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "La réservation a échoué, veuillez réessayer")));
                            });
                })
                .flatMap(saved -> publisher.publishCreated(AppointmentEvent.from(saved)).thenReturn(saved));
    }

    public Flux<Appointment> myAppointments(AuthUser user) {
        return user.isDoctor()
                ? repository.findByDoctorEmailOrderByStartTimeDesc(user.email())
                : repository.findByPatientEmailOrderByStartTimeDesc(user.email());
    }

    public Mono<Appointment> getOne(AuthUser user, Long id) {
        return findOwned(user, id);
    }

    public Mono<Appointment> cancel(AuthUser user, Long id) {
        return findOwned(user, id)
                .flatMap(a -> {
                    if (a.getStatus() != AppointmentStatus.CONFIRMED) {
                        return Mono.error(new ApiException(HttpStatus.CONFLICT, "Seuls les rendez-vous confirmés peuvent être annulés"));
                    }
                    if (a.getStartTime().isBefore(LocalDateTime.now())) {
                        return Mono.error(new ApiException(HttpStatus.CONFLICT, "Un rendez-vous passé ne peut pas être annulé"));
                    }
                    a.setStatus(AppointmentStatus.CANCELLED);
                    return repository.save(a);
                })
                // doctor-service frees the slot and notification-service notifies both parties
                .flatMap(saved -> publisher.publishCancelled(AppointmentEvent.from(saved)).thenReturn(saved));
    }

    public Mono<Appointment> complete(AuthUser doctor, Long id) {
        return findOwned(doctor, id)
                .flatMap(a -> {
                    if (a.getStatus() != AppointmentStatus.CONFIRMED) {
                        return Mono.error(new ApiException(HttpStatus.CONFLICT, "Seuls les rendez-vous confirmés peuvent être terminés"));
                    }
                    a.setStatus(AppointmentStatus.COMPLETED);
                    return repository.save(a);
                });
    }

    public Mono<AppointmentStats> stats(AuthUser user) {
        LocalDateTime now = LocalDateTime.now();
        LocalDate today = LocalDate.now();
        return myAppointments(user).collectList().map((List<Appointment> list) -> new AppointmentStats(
                list.size(),
                list.stream().filter(a -> a.getStatus() == AppointmentStatus.CONFIRMED && a.getStartTime().isAfter(now)).count(),
                list.stream().filter(a -> a.getStatus() != AppointmentStatus.CANCELLED && a.getStartTime().toLocalDate().equals(today)).count(),
                list.stream().filter(a -> a.getStatus() == AppointmentStatus.COMPLETED).count(),
                list.stream().filter(a -> a.getStatus() == AppointmentStatus.CANCELLED).count()));
    }

    private Mono<Appointment> findOwned(AuthUser user, Long id) {
        return repository.findById(id)
                .switchIfEmpty(Mono.error(new ApiException(HttpStatus.NOT_FOUND, "Rendez-vous introuvable")))
                .filter(a -> a.getPatientEmail().equalsIgnoreCase(user.email()) || a.getDoctorEmail().equalsIgnoreCase(user.email()))
                .switchIfEmpty(Mono.error(new ApiException(HttpStatus.FORBIDDEN, "Ce rendez-vous ne vous appartient pas")));
    }
}
