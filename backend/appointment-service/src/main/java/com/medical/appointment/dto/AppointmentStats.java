package com.medical.appointment.dto;

public record AppointmentStats(long total, long upcoming, long today, long completed, long cancelled) {
}
