package com.medical.appointment.contract;

import com.medical.appointment.client.DoctorClient;
import com.medical.appointment.exception.ApiException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.RegisterExtension;
import org.springframework.cloud.contract.stubrunner.junit.StubRunnerExtension;
import org.springframework.cloud.contract.stubrunner.spring.StubRunnerProperties;
import org.springframework.http.HttpStatus;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.test.StepVerifier;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Consumer-side contract test: DoctorClient is exercised against a WireMock server
 * built from the stubs that doctor-service generated from its contracts
 * (com.medical:doctor-service:stubs, resolved from the local Maven repository).
 * If doctor-service changes its API in a way that breaks this consumer, this test fails.
 */
class DoctorClientContractTest {

    @RegisterExtension
    static StubRunnerExtension stubRunner = new StubRunnerExtension()
            .downloadStub("com.medical", "doctor-service", "+", "stubs")
            .withPort(8090)
            .stubsMode(StubRunnerProperties.StubsMode.LOCAL);

    private DoctorClient doctorClient;

    @BeforeEach
    void setUp() {
        doctorClient = new DoctorClient(WebClient.builder().baseUrl("http://localhost:8090").build());
    }

    @Test
    void shouldGetSlotDetails() {
        StepVerifier.create(doctorClient.getSlot(1L, null))
                .assertNext(slot -> {
                    assertThat(slot.slotId()).isEqualTo(1L);
                    assertThat(slot.doctorId()).isEqualTo(10L);
                    assertThat(slot.doctorName()).isEqualTo("Amira Mansour");
                    assertThat(slot.status()).isEqualTo("AVAILABLE");
                    assertThat(slot.startTime()).isEqualTo(LocalDateTime.of(2027, 1, 15, 9, 0));
                })
                .verifyComplete();
    }

    @Test
    void shouldReserveAvailableSlot() {
        StepVerifier.create(doctorClient.reserveSlot(1L, null))
                .assertNext(slot -> {
                    assertThat(slot.status()).isEqualTo("BOOKED");
                    assertThat(slot.doctorEmail()).isEqualTo("amira.mansour@medibook.com");
                    assertThat(slot.specialty()).isEqualTo("Cardiologie");
                    assertThat(slot.endTime()).isEqualTo(LocalDateTime.of(2027, 1, 15, 9, 30));
                })
                .verifyComplete();
    }

    @Test
    void shouldFailWithConflictWhenSlotAlreadyBooked() {
        StepVerifier.create(doctorClient.reserveSlot(2L, null))
                .expectErrorSatisfies(e -> {
                    assertThat(e).isInstanceOf(ApiException.class);
                    assertThat(((ApiException) e).getStatus()).isEqualTo(HttpStatus.CONFLICT);
                    assertThat(e.getMessage()).isEqualTo("Ce créneau n'est plus disponible");
                })
                .verify();
    }
}
