package com.medical.appointment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record BookingRequest(
        @NotNull Long slotId,
        @Size(max = 1000) String reason) {
}
