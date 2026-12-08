package com.medical.doctor.messaging;

import com.medical.doctor.config.RabbitConfig;
import com.medical.doctor.service.DoctorService;
import com.medical.doctor.service.SlotService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EventListeners {

    private static final Logger log = LoggerFactory.getLogger(EventListeners.class);

    private final DoctorService doctorService;
    private final SlotService slotService;

    public EventListeners(DoctorService doctorService, SlotService slotService) {
        this.doctorService = doctorService;
        this.slotService = slotService;
    }

    /** A doctor account was created in auth-service: create the matching public profile. */
    @RabbitListener(queues = RabbitConfig.USER_REGISTERED_QUEUE)
    public void onUserRegistered(UserRegisteredEvent event) {
        if (!"DOCTOR".equals(event.role())) return;
        log.info("Received user.registered for doctor {}", event.email());
        doctorService.createProfileFromRegistration(event);
    }

    /** An appointment was cancelled in appointment-service: the slot becomes bookable again. */
    @RabbitListener(queues = RabbitConfig.APPOINTMENT_CANCELLED_QUEUE)
    public void onAppointmentCancelled(AppointmentEvent event) {
        log.info("Received appointment.cancelled #{} -> releasing slot {}", event.appointmentId(), event.slotId());
        slotService.release(event.slotId());
    }
}
