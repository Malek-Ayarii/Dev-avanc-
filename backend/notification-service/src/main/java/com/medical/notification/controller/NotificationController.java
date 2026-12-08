package com.medical.notification.controller;

import com.medical.notification.entity.Notification;
import com.medical.notification.security.AuthUser;
import com.medical.notification.service.NotificationService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @GetMapping("/me")
    public List<Notification> mine(@AuthenticationPrincipal AuthUser user) {
        return service.forUser(user.email());
    }

    @GetMapping("/me/unread-count")
    public Map<String, Long> unread(@AuthenticationPrincipal AuthUser user) {
        return Map.of("count", service.unreadCount(user.email()));
    }

    @PatchMapping("/{id}/read")
    public Notification markRead(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return service.markRead(user.email(), id);
    }

    @PatchMapping("/me/read-all")
    public Map<String, Integer> markAllRead(@AuthenticationPrincipal AuthUser user) {
        return Map.of("updated", service.markAllRead(user.email()));
    }
}
