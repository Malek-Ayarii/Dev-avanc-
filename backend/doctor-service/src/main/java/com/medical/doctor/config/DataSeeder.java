package com.medical.doctor.config;

import com.medical.doctor.entity.AvailabilitySlot;
import com.medical.doctor.entity.Doctor;
import com.medical.doctor.repository.DoctorRepository;
import com.medical.doctor.repository.SlotRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

/** Demo doctors (emails match the accounts seeded by auth-service) and two weeks of availabilities. */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final DoctorRepository doctorRepository;
    private final SlotRepository slotRepository;

    public DataSeeder(DoctorRepository doctorRepository, SlotRepository slotRepository) {
        this.doctorRepository = doctorRepository;
        this.slotRepository = slotRepository;
    }

    @Override
    public void run(String... args) {
        if (doctorRepository.count() > 0) return;

        List<Doctor> doctors = doctorRepository.saveAll(List.of(
                new Doctor("amira.mansour@medibook.com", "Amira", "Mansour", "Cardiologie", "Tunis",
                        "12 Avenue Habib Bourguiba, Tunis", "+216 71 100 200",
                        "Cardiologue diplômée de la Faculté de Médecine de Tunis, spécialisée en échocardiographie et prévention des maladies cardiovasculaires.",
                        80, 14, "Français, Arabe, Anglais", 4.9),
                new Doctor("karim.haddad@medibook.com", "Karim", "Haddad", "Dermatologie", "Sousse",
                        "5 Rue de la Corniche, Sousse", "+216 71 100 201",
                        "Dermatologue esthétique et médicale. Prise en charge de l'acné, de l'eczéma et dépistage des cancers de la peau.",
                        70, 9, "Français, Arabe", 4.7),
                new Doctor("leila.gharbi@medibook.com", "Leila", "Gharbi", "Pédiatrie", "Tunis",
                        "Clinique Les Jasmins, Ariana", "+216 71 100 202",
                        "Pédiatre attentive au suivi du développement de l'enfant, de la naissance à l'adolescence. Vaccinations et conseils nutritionnels.",
                        60, 11, "Français, Arabe, Italien", 4.8),
                new Doctor("mehdi.jaziri@medibook.com", "Mehdi", "Jaziri", "Médecine générale", "Sfax",
                        "88 Route de Gremda, Sfax", "+216 71 100 203",
                        "Médecin généraliste. Consultations de suivi, bilans de santé, certificats médicaux et prise en charge des maladies chroniques.",
                        45, 6, "Français, Arabe, Anglais", 4.6),
                new Doctor("nour.kammoun@medibook.com", "Nour", "Kammoun", "Ophtalmologie", "Monastir",
                        "Centre Médical El Amen, Monastir", "+216 71 100 204",
                        "Ophtalmologue spécialisée en chirurgie réfractive, glaucome et examens de la vue pour adultes et enfants.",
                        75, 12, "Français, Arabe", 4.8),
                new Doctor("sami.bouazizi@medibook.com", "Sami", "Bouazizi", "Dentisterie", "Tunis",
                        "21 Rue du Lac Léman, Les Berges du Lac", "+216 71 100 205",
                        "Chirurgien-dentiste : soins conservateurs, implantologie et orthodontie invisible.",
                        65, 8, "Français, Arabe, Allemand", 4.5)
        ));

        List<AvailabilitySlot> slots = new ArrayList<>();
        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();
        for (int i = 0; i < doctors.size(); i++) {
            Doctor d = doctors.get(i);
            for (int day = 0; day < 21; day++) {
                LocalDate date = today.plusDays(day);
                if (date.getDayOfWeek() == DayOfWeek.SUNDAY) continue;
                // each doctor has one weekday off, for some variety in the calendar
                if (date.getDayOfWeek().getValue() == (i % 6) + 1 && i % 2 == 0) continue;
                addRange(slots, d.getId(), date, LocalTime.of(9, 0), LocalTime.of(12, 0), 30, now);
                if (date.getDayOfWeek() != DayOfWeek.SATURDAY) {
                    addRange(slots, d.getId(), date, LocalTime.of(14, 0), LocalTime.of(17, 0), 30, now);
                }
            }
        }
        slotRepository.saveAll(slots);
        log.info("Seeded {} doctors and {} availability slots", doctors.size(), slots.size());
    }

    private void addRange(List<AvailabilitySlot> slots, Long doctorId, LocalDate date, LocalTime from, LocalTime to,
                          int minutes, LocalDateTime now) {
        for (LocalTime t = from; t.plusMinutes(minutes).compareTo(to) <= 0; t = t.plusMinutes(minutes)) {
            LocalDateTime start = date.atTime(t);
            if (start.isAfter(now)) {
                slots.add(new AvailabilitySlot(doctorId, start, start.plusMinutes(minutes)));
            }
        }
    }
}
