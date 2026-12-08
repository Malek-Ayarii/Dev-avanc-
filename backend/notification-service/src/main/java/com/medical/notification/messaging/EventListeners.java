package com.medical.notification.messaging;

import com.medical.notification.config.RabbitConfig;
import com.medical.notification.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class EventListeners {

    private static final Logger log = LoggerFactory.getLogger(EventListeners.class);
    private final NotificationService service;

    public EventListeners(NotificationService service) {
        this.service = service;
    }

    @RabbitListener(queues = RabbitConfig.APPOINTMENT_CREATED_QUEUE)
    public void onAppointmentCreated(AppointmentEvent event) {
        log.info("Received appointment.created #{}", event.appointmentId());
        service.onAppointmentCreated(event);
    }

    @RabbitListener(queues = RabbitConfig.APPOINTMENT_CANCELLED_QUEUE)
    public void onAppointmentCancelled(AppointmentEvent event) {
        log.info("Received appointment.cancelled #{}", event.appointmentId());
        service.onAppointmentCancelled(event);
    }

    @RabbitListener(queues = RabbitConfig.USER_REGISTERED_QUEUE)
    public void onUserRegistered(UserRegisteredEvent event) {
        log.info("Received user.registered for {}", event.email());
        service.onUserRegistered(event);
    }
}
