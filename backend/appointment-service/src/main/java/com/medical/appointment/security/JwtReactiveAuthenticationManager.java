package com.medical.appointment.security;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.ReactiveAuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

import java.util.List;

/** Reactive authentication: the "credentials" of the incoming Authentication is the raw JWT. */
@Component
public class JwtReactiveAuthenticationManager implements ReactiveAuthenticationManager {

    private final JwtService jwtService;

    public JwtReactiveAuthenticationManager(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public Mono<Authentication> authenticate(Authentication authentication) {
        String token = (String) authentication.getCredentials();
        return Mono.fromCallable(() -> jwtService.parse(token))
                .<Authentication>map(user -> new UsernamePasswordAuthenticationToken(user, token,
                        List.of(new SimpleGrantedAuthority("ROLE_" + user.role()))))
                .onErrorMap(e -> new BadCredentialsException("Invalid JWT", e));
    }
}
