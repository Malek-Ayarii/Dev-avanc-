package com.medical.notification.messaging;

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
}
