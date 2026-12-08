package com.medical.appointment.dto;

import java.time.LocalDateTime;

/** Response of doctor-service /api/slots/{id}[/reserve] - see the contracts published by doctor-service. */
public record SlotDetails(
        Long slotId,
        Long doctorId,
        String doctorEmail,
        String doctorName,
        String specialty,
        LocalDateTime startTime,
        LocalDateTime endTime,
        String status) {
}
