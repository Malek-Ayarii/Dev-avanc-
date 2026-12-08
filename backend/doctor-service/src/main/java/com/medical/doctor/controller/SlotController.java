package com.medical.doctor.controller;

import com.medical.doctor.dto.SlotDetails;
import com.medical.doctor.service.SlotService;
import org.springframework.web.bind.annotation.*;

/**
 * Endpoints consumed by appointment-service (WebClient). Covered by consumer-driven contracts.
 */
@RestController
@RequestMapping("/api/slots")
public class SlotController {

    private final SlotService slotService;

    public SlotController(SlotService slotService) {
        this.slotService = slotService;
    }

    @GetMapping("/{id}")
    public SlotDetails get(@PathVariable Long id) {
        return slotService.getDetails(id);
    }

    @PostMapping("/{id}/reserve")
    public SlotDetails reserve(@PathVariable Long id) {
        return slotService.reserve(id);
    }

    @PostMapping("/{id}/release")
    public SlotDetails release(@PathVariable Long id) {
        return slotService.release(id);
    }
}
