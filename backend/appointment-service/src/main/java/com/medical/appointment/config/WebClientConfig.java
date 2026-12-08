package com.medical.appointment.config;

import com.medical.appointment.client.DoctorClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class WebClientConfig {

    @Bean
    @LoadBalanced
    public WebClient.Builder loadBalancedWebClientBuilder() {
        return WebClient.builder();
    }

    @Bean
    public DoctorClient doctorClient(WebClient.Builder loadBalancedWebClientBuilder,
                                     @Value("${services.doctor-service.url}") String doctorServiceUrl) {
        return new DoctorClient(loadBalancedWebClientBuilder.baseUrl(doctorServiceUrl).build());
    }
}
