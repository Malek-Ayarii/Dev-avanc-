package com.medical.auth.config;

import com.medical.auth.entity.Role;
import com.medical.auth.entity.User;
import com.medical.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Demo accounts. Doctor emails match the profiles seeded by doctor-service.
 * Password for every demo account: password123
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private final UserRepository repository;
    private final PasswordEncoder encoder;

    public DataSeeder(UserRepository repository, PasswordEncoder encoder) {
        this.repository = repository;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (repository.count() > 0) return;
        String pwd = encoder.encode("password123");
        List<User> users = List.of(
                new User("patient@medibook.com", pwd, "Sarah", "Ben Ali", "+216 20 111 222", Role.PATIENT),
                new User("youssef@medibook.com", pwd, "Youssef", "Trabelsi", "+216 22 333 444", Role.PATIENT),
                new User("amira.mansour@medibook.com", pwd, "Amira", "Mansour", "+216 71 100 200", Role.DOCTOR),
                new User("karim.haddad@medibook.com", pwd, "Karim", "Haddad", "+216 71 100 201", Role.DOCTOR),
                new User("leila.gharbi@medibook.com", pwd, "Leila", "Gharbi", "+216 71 100 202", Role.DOCTOR),
                new User("mehdi.jaziri@medibook.com", pwd, "Mehdi", "Jaziri", "+216 71 100 203", Role.DOCTOR),
                new User("nour.kammoun@medibook.com", pwd, "Nour", "Kammoun", "+216 71 100 204", Role.DOCTOR),
                new User("sami.bouazizi@medibook.com", pwd, "Sami", "Bouazizi", "+216 71 100 205", Role.DOCTOR)
        );
        repository.saveAll(users);
        log.info("Seeded {} demo users (password: password123)", users.size());
    }
}
