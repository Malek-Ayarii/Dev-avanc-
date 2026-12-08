package com.medical.doctor.dto;

import com.medical.doctor.entity.AvailabilitySlot;

import java.time.LocalDateTime;

public record SlotResponse(Long id, Long doctorId, LocalDateTime startTime, LocalDateTime endTime, String status) {
    public static SlotResponse from(AvailabilitySlot s) {
        return new SlotResponse(s.getId(), s.getDoctorId(), s.getStartTime(), s.getEndTime(), s.getStatus().name());
    }
}
