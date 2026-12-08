package com.medical.doctor.dto;

import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.LocalDateTime;

/**
 * Representation shared with appointment-service. Its shape is pinned by the
 * Spring Cloud Contract definitions in src/test/resources/contracts.
 */
public record SlotDetails(
        Long slotId,
        Long doctorId,
        String doctorEmail,
        String doctorName,
        String specialty,
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss") LocalDateTime startTime,
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss") LocalDateTime endTime,
        String status) {
}
