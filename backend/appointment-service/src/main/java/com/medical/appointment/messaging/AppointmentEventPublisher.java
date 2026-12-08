package com.medical.appointment.messaging;

import com.medical.appointment.config.RabbitConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

/**
 * Publishes domain events to RabbitMQ. RabbitTemplate is blocking, so the call is
 * moved off the event loop onto the boundedElastic scheduler.
 */
@Component
public class AppointmentEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(AppointmentEventPublisher.class);
    private final RabbitTemplate rabbitTemplate;

    public AppointmentEventPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public Mono<Void> publishCreated(AppointmentEvent event) {
        return publish(RabbitConfig.APPOINTMENT_CREATED_KEY, event);
    }

    public Mono<Void> publishCancelled(AppointmentEvent event) {
        return publish(RabbitConfig.APPOINTMENT_CANCELLED_KEY, event);
    }

    private Mono<Void> publish(String routingKey, AppointmentEvent event) {
        return Mono.fromRunnable(() -> {
                    rabbitTemplate.convertAndSend(RabbitConfig.EXCHANGE, routingKey, event);
                    log.info("Published {} for appointment #{}", routingKey, event.appointmentId());
                })
                .subscribeOn(Schedulers.boundedElastic())
                .onErrorResume(e -> {
                    log.error("Could not publish {} for appointment #{}: {}", routingKey, event.appointmentId(), e.getMessage());
                    return Mono.empty();
                })
                .then();
    }
}
