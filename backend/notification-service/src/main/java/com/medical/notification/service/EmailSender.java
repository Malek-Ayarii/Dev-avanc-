package com.medical.notification.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * Simulated e-mail channel (logs the message). Replace with spring-boot-starter-mail
 * and a JavaMailSender to send real e-mails.
 */
@Component
public class EmailSender {

    private static final Logger log = LoggerFactory.getLogger(EmailSender.class);

    public void send(String to, String subject, String body) {
        log.info("""

                ============ EMAIL (simulated) ============
                To      : {}
                Subject : {}
                {}
                ==========================================""", to, subject, body);
    }
}
