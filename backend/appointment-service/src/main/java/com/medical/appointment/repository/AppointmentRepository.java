package com.medical.appointment.repository;

import com.medical.appointment.entity.Appointment;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;

public interface AppointmentRepository extends ReactiveCrudRepository<Appointment, Long> {

    Flux<Appointment> findByPatientEmailOrderByStartTimeDesc(String patientEmail);

    Flux<Appointment> findByDoctorEmailOrderByStartTimeDesc(String doctorEmail);
}
