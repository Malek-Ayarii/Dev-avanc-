package com.medical.doctor.controller;

import com.medical.doctor.dto.*;
import com.medical.doctor.security.AuthUser;
import com.medical.doctor.service.DoctorService;
import com.medical.doctor.service.SlotService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController {

    private final DoctorService doctorService;
    private final SlotService slotService;

    public DoctorController(DoctorService doctorService, SlotService slotService) {
        this.doctorService = doctorService;
        this.slotService = slotService;
    }

    // ---------- public ----------

    @GetMapping
    public List<DoctorResponse> search(@RequestParam(required = false) String specialty,
                                       @RequestParam(required = false) String q) {
        return doctorService.search(specialty, q);
    }

    @GetMapping("/specialties")
    public List<String> specialties() {
        return doctorService.specialties();
    }

    @GetMapping("/{id:\\d+}")
    public DoctorResponse getById(@PathVariable Long id) {
        return doctorService.getById(id);
    }

    @GetMapping("/{id:\\d+}/slots")
    public List<SlotResponse> doctorSlots(@PathVariable Long id,
                                          @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                          @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
                                          @RequestParam(defaultValue = "true") boolean onlyAvailable) {
        return slotService.getDoctorSlots(id, from, to, onlyAvailable);
    }

    // ---------- logged-in doctor ----------

    @GetMapping("/me")
    public DoctorResponse me(@AuthenticationPrincipal AuthUser user) {
        return doctorService.getByEmail(user.email());
    }

    @PutMapping("/me")
    public DoctorResponse updateMe(@AuthenticationPrincipal AuthUser user, @Valid @RequestBody DoctorUpdateRequest req) {
        return doctorService.update(user.email(), req);
    }

    @GetMapping("/me/slots")
    public List<SlotResponse> mySlots(@AuthenticationPrincipal AuthUser user,
                                      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return slotService.getMySlots(user.email(), from, to);
    }

    @PostMapping("/me/slots")
    @ResponseStatus(HttpStatus.CREATED)
    public List<SlotResponse> createSlots(@AuthenticationPrincipal AuthUser user, @Valid @RequestBody SlotBatchRequest req) {
        return slotService.createSlots(user.email(), req);
    }

    @DeleteMapping("/me/slots/{slotId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSlot(@AuthenticationPrincipal AuthUser user, @PathVariable Long slotId) {
        slotService.deleteSlot(user.email(), slotId);
    }
}
