package com.medical.doctor.service;

import com.medical.doctor.dto.SlotBatchRequest;
import com.medical.doctor.dto.SlotDetails;
import com.medical.doctor.dto.SlotResponse;
import com.medical.doctor.entity.AvailabilitySlot;
import com.medical.doctor.entity.Doctor;
import com.medical.doctor.entity.SlotStatus;
import com.medical.doctor.exception.ApiException;
import com.medical.doctor.repository.SlotRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class SlotService {

    private static final Logger log = LoggerFactory.getLogger(SlotService.class);

    private final SlotRepository slotRepository;
    private final DoctorService doctorService;

    public SlotService(SlotRepository slotRepository, DoctorService doctorService) {
        this.slotRepository = slotRepository;
        this.doctorService = doctorService;
    }

    /** Public calendar of a doctor. */
    @Transactional(readOnly = true)
    public List<SlotResponse> getDoctorSlots(Long doctorId, LocalDate from, LocalDate to, boolean onlyAvailable) {
        doctorService.findById(doctorId);
        LocalDateTime start = from == null ? LocalDateTime.now() : from.atStartOfDay();
        if (start.isBefore(LocalDateTime.now())) start = LocalDateTime.now();
        LocalDateTime end = (to == null ? LocalDate.now().plusDays(30) : to).plusDays(1).atStartOfDay();
        List<AvailabilitySlot> slots = onlyAvailable
                ? slotRepository.findByDoctorIdAndStatusAndStartTimeBetweenOrderByStartTime(doctorId, SlotStatus.AVAILABLE, start, end)
                : slotRepository.findByDoctorIdAndStartTimeBetweenOrderByStartTime(doctorId, start, end);
        return slots.stream().map(SlotResponse::from).toList();
    }

    /** Calendar of the logged-in doctor (includes booked slots and past slots of the range). */
    @Transactional(readOnly = true)
    public List<SlotResponse> getMySlots(String email, LocalDate from, LocalDate to) {
        Doctor d = doctorService.findByEmail(email);
        LocalDateTime start = (from == null ? LocalDate.now() : from).atStartOfDay();
        LocalDateTime end = (to == null ? LocalDate.now().plusDays(30) : to).plusDays(1).atStartOfDay();
        return slotRepository.findByDoctorIdAndStartTimeBetweenOrderByStartTime(d.getId(), start, end)
                .stream().map(SlotResponse::from).toList();
    }

    @Transactional
    public List<SlotResponse> createSlots(String email, SlotBatchRequest req) {
        Doctor d = doctorService.findByEmail(email);
        if (!req.endTime().isAfter(req.startTime())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "L'heure de fin doit être après l'heure de début");
        }
        LocalDateTime cursor = req.date().atTime(req.startTime());
        LocalDateTime limit = req.date().atTime(req.endTime());
        if (limit.isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Impossible de créer des disponibilités dans le passé");
        }
        List<AvailabilitySlot> created = new ArrayList<>();
        while (!cursor.plusMinutes(req.durationMinutes()).isAfter(limit)) {
            LocalDateTime slotEnd = cursor.plusMinutes(req.durationMinutes());
            boolean overlaps = slotRepository.existsByDoctorIdAndStartTimeLessThanAndEndTimeGreaterThan(d.getId(), slotEnd, cursor);
            if (cursor.isAfter(LocalDateTime.now()) && !overlaps) {
                created.add(new AvailabilitySlot(d.getId(), cursor, slotEnd));
            }
            cursor = slotEnd;
        }
        if (created.isEmpty()) {
            throw new ApiException(HttpStatus.CONFLICT, "Aucun créneau créé : cette plage chevauche des disponibilités existantes");
        }
        return slotRepository.saveAll(created).stream().map(SlotResponse::from).toList();
    }

    @Transactional
    public void deleteSlot(String email, Long slotId) {
        Doctor d = doctorService.findByEmail(email);
        AvailabilitySlot slot = find(slotId);
        if (!slot.getDoctorId().equals(d.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Ce créneau ne vous appartient pas");
        }
        if (slot.getStatus() == SlotStatus.BOOKED) {
            throw new ApiException(HttpStatus.CONFLICT, "Un créneau réservé ne peut pas être supprimé");
        }
        slotRepository.delete(slot);
    }

    @Transactional(readOnly = true)
    public SlotDetails getDetails(Long slotId) {
        return toDetails(find(slotId));
    }

    /** Called synchronously by appointment-service when a patient books. */
    @Transactional
    public SlotDetails reserve(Long slotId) {
        AvailabilitySlot slot = find(slotId);
        if (slot.getStatus() != SlotStatus.AVAILABLE || slot.getStartTime().isBefore(LocalDateTime.now())) {
            throw new ApiException(HttpStatus.CONFLICT, "Ce créneau n'est plus disponible");
        }
        slot.setStatus(SlotStatus.BOOKED);
        slotRepository.saveAndFlush(slot);
        log.info("Slot {} reserved", slotId);
        return toDetails(slot);
    }

    /** Called on cancellation (event) or as a compensation when booking fails downstream. */
    @Transactional
    public SlotDetails release(Long slotId) {
        AvailabilitySlot slot = find(slotId);
        if (slot.getStatus() == SlotStatus.BOOKED) {
            slot.setStatus(SlotStatus.AVAILABLE);
            slotRepository.save(slot);
            log.info("Slot {} released", slotId);
        }
        return toDetails(slot);
    }

    private AvailabilitySlot find(Long id) {
        return slotRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Créneau introuvable"));
    }

    private SlotDetails toDetails(AvailabilitySlot s) {
        Doctor d = doctorService.findById(s.getDoctorId());
        return new SlotDetails(s.getId(), d.getId(), d.getEmail(), d.getFullName(), d.getSpecialty(),
                s.getStartTime(), s.getEndTime(), s.getStatus().name());
    }
}
