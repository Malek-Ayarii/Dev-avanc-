package com.medical.appointment.messaging;

import com.medical.appointment.entity.Appointment;

import java.time.LocalDateTime;

public record AppointmentEvent(
        Long appointmentId,
        Long slotId,
        Long doctorId,
        String doctorEmail,
        String doctorName,
        String specialty,
        String patientEmail,
        String patientName,
        LocalDateTime startTime,
        LocalDateTime endTime,
        String reason,
        String status) {

    public static AppointmentEvent from(Appointment a) {
        return new AppointmentEvent(a.getId(), a.getSlotId(), a.getDoctorId(), a.getDoctorEmail(), a.getDoctorName(),
                a.getSpecialty(), a.getPatientEmail(), a.getPatientName(), a.getStartTime(), a.getEndTime(),
                a.getReason(), a.getStatus().name());
    }
}
