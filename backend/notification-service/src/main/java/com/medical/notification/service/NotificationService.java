package com.medical.notification.service;

import com.medical.notification.entity.Notification;
import com.medical.notification.entity.NotificationType;
import com.medical.notification.messaging.AppointmentEvent;
import com.medical.notification.messaging.UserRegisteredEvent;
import com.medical.notification.repository.NotificationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

@Service
public class NotificationService {

    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("EEEE d MMMM yyyy 'à' HH:mm", Locale.FRENCH);

    private final NotificationRepository repository;
    private final EmailSender emailSender;

    public NotificationService(NotificationRepository repository, EmailSender emailSender) {
        this.repository = repository;
        this.emailSender = emailSender;
    }

    @Transactional
    public void onAppointmentCreated(AppointmentEvent e) {
        String when = e.startTime().format(DATE);
        notify(e.patientEmail(), NotificationType.APPOINTMENT_CREATED, "Rendez-vous confirmé",
                "Votre rendez-vous avec Dr. " + e.doctorName() + " (" + e.specialty() + ") est confirmé pour le " + when + ".",
                e.appointmentId());
        notify(e.doctorEmail(), NotificationType.APPOINTMENT_CREATED, "Nouveau rendez-vous",
                e.patientName() + " a réservé une consultation le " + when
                        + (e.reason() == null || e.reason().isBlank() ? "." : ". Motif : " + e.reason()),
                e.appointmentId());
    }

    @Transactional
    public void onAppointmentCancelled(AppointmentEvent e) {
        String when = e.startTime().format(DATE);
        notify(e.patientEmail(), NotificationType.APPOINTMENT_CANCELLED, "Rendez-vous annulé",
                "Votre rendez-vous avec Dr. " + e.doctorName() + " du " + when + " a été annulé.",
                e.appointmentId());
        notify(e.doctorEmail(), NotificationType.APPOINTMENT_CANCELLED, "Rendez-vous annulé",
                "Le rendez-vous de " + e.patientName() + " du " + when + " a été annulé. Le créneau est de nouveau disponible.",
                e.appointmentId());
    }

    @Transactional
    public void onUserRegistered(UserRegisteredEvent e) {
        String msg = "DOCTOR".equals(e.role())
                ? "Bienvenue Dr. " + e.lastName() + " ! Ajoutez vos disponibilités pour recevoir vos premiers rendez-vous."
                : "Bienvenue " + e.firstName() + " ! Trouvez un médecin et réservez votre consultation en quelques clics.";
        notify(e.email(), NotificationType.WELCOME, "Bienvenue sur MediBook", msg, null);
    }

    @Transactional(readOnly = true)
    public List<Notification> forUser(String email) {
        return repository.findTop50ByRecipientEmailIgnoreCaseOrderByCreatedAtDesc(email);
    }

    @Transactional(readOnly = true)
    public long unreadCount(String email) {
        return repository.countByRecipientEmailIgnoreCaseAndReadFalse(email);
    }

    @Transactional
    public Notification markRead(String email, Long id) {
        Notification n = repository.findById(id)
                .filter(x -> x.getRecipientEmail().equalsIgnoreCase(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification introuvable"));
        n.setRead(true);
        return n;
    }

    @Transactional
    public int markAllRead(String email) {
        return repository.markAllRead(email);
    }

    private void notify(String to, NotificationType type, String title, String message, Long appointmentId) {
        repository.save(new Notification(to, type, title, message, appointmentId));
        emailSender.send(to, "[MediBook] " + title, message);
    }
}
