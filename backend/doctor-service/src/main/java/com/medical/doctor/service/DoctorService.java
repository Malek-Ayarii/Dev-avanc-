package com.medical.doctor.service;

import com.medical.doctor.dto.DoctorResponse;
import com.medical.doctor.dto.DoctorUpdateRequest;
import com.medical.doctor.entity.Doctor;
import com.medical.doctor.entity.SlotStatus;
import com.medical.doctor.exception.ApiException;
import com.medical.doctor.messaging.UserRegisteredEvent;
import com.medical.doctor.repository.DoctorRepository;
import com.medical.doctor.repository.SlotRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final SlotRepository slotRepository;

    public DoctorService(DoctorRepository doctorRepository, SlotRepository slotRepository) {
        this.doctorRepository = doctorRepository;
        this.slotRepository = slotRepository;
    }

    @Transactional(readOnly = true)
    public List<DoctorResponse> search(String specialty, String q) {
        return doctorRepository.search(blankToNull(specialty), blankToNull(q)).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> specialties() {
        return doctorRepository.findAllSpecialties();
    }

    @Transactional(readOnly = true)
    public DoctorResponse getById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional(readOnly = true)
    public DoctorResponse getByEmail(String email) {
        return toResponse(findByEmail(email));
    }

    @Transactional
    public DoctorResponse update(String email, DoctorUpdateRequest req) {
        Doctor d = findByEmail(email);
        d.setSpecialty(req.specialty().trim());
        d.setCity(req.city());
        d.setAddress(req.address());
        d.setPhone(req.phone());
        d.setBio(req.bio());
        d.setConsultationFee(req.consultationFee());
        d.setYearsOfExperience(req.yearsOfExperience());
        d.setLanguages(req.languages());
        return toResponse(doctorRepository.save(d));
    }

    @Transactional
    public void createProfileFromRegistration(UserRegisteredEvent e) {
        if (doctorRepository.existsByEmailIgnoreCase(e.email())) return;
        Doctor d = new Doctor(e.email(), e.firstName(), e.lastName(),
                StringUtils.hasText(e.specialty()) ? e.specialty() : "Médecine générale",
                e.city(), null, e.phone(),
                "Nouveau praticien sur MediBook.", 60, 0, "Français, Arabe", null);
        d.setUserId(e.userId());
        doctorRepository.save(d);
    }

    public Doctor findById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Médecin introuvable"));
    }

    public Doctor findByEmail(String email) {
        return doctorRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,
                        "Profil médecin introuvable (création en cours, réessayez dans un instant)"));
    }

    private DoctorResponse toResponse(Doctor d) {
        LocalDateTime now = LocalDateTime.now();
        long available = slotRepository.countByDoctorIdAndStatusAndStartTimeAfter(d.getId(), SlotStatus.AVAILABLE, now);
        LocalDateTime next = slotRepository
                .findFirstByDoctorIdAndStatusAndStartTimeAfterOrderByStartTime(d.getId(), SlotStatus.AVAILABLE, now)
                .map(s -> s.getStartTime()).orElse(null);
        return new DoctorResponse(d.getId(), d.getEmail(), d.getFirstName(), d.getLastName(), d.getFullName(),
                d.getSpecialty(), d.getCity(), d.getAddress(), d.getPhone(), d.getBio(), d.getConsultationFee(),
                d.getYearsOfExperience(), d.getLanguages(), d.getRating(), available, next);
    }

    private static String blankToNull(String s) {
        return StringUtils.hasText(s) ? s.trim() : null;
    }
}
