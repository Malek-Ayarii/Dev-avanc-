package com.medical.appointment.client;

import com.medical.appointment.dto.SlotDetails;
import com.medical.appointment.exception.ApiException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;

import java.util.Map;

/**
 * Reactive, non-blocking client of doctor-service.
 * In production the WebClient is @LoadBalanced and targets "http://doctor-service" (resolved by Eureka);
 * in the contract test it targets the WireMock server started from doctor-service's stubs.
 */
public class DoctorClient {

    private final WebClient webClient;

    public DoctorClient(WebClient webClient) {
        this.webClient = webClient;
    }

    public Mono<SlotDetails> getSlot(Long slotId, String bearerToken) {
        return webClient.get()
                .uri("/api/slots/{id}", slotId)
                .headers(h -> setAuth(h, bearerToken))
                .retrieve()
                .bodyToMono(SlotDetails.class)
                .onErrorMap(WebClientResponseException.class, this::translate);
    }

    public Mono<SlotDetails> reserveSlot(Long slotId, String bearerToken) {
        return webClient.post()
                .uri("/api/slots/{id}/reserve", slotId)
                .headers(h -> setAuth(h, bearerToken))
                .retrieve()
                .bodyToMono(SlotDetails.class)
                .onErrorMap(WebClientResponseException.class, this::translate);
    }

    public Mono<SlotDetails> releaseSlot(Long slotId, String bearerToken) {
        return webClient.post()
                .uri("/api/slots/{id}/release", slotId)
                .headers(h -> setAuth(h, bearerToken))
                .retrieve()
                .bodyToMono(SlotDetails.class)
                .onErrorMap(WebClientResponseException.class, this::translate);
    }

    private void setAuth(HttpHeaders headers, String bearerToken) {
        if (bearerToken != null) headers.set(HttpHeaders.AUTHORIZATION, bearerToken);
    }

    @SuppressWarnings("unchecked")
    private Throwable translate(WebClientResponseException e) {
        String message = "Erreur du service médecins";
        try {
            Map<String, Object> body = e.getResponseBodyAs(Map.class);
            if (body != null && body.get("message") != null) message = body.get("message").toString();
        } catch (Exception ignored) {
            // keep default message
        }
        HttpStatus status = HttpStatus.resolve(e.getStatusCode().value());
        return new ApiException(status == null ? HttpStatus.BAD_GATEWAY : status, message);
    }
}
