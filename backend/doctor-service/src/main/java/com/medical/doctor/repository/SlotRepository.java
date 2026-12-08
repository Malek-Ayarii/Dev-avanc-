package com.medical.doctor.repository;

import com.medical.doctor.entity.AvailabilitySlot;
import com.medical.doctor.entity.SlotStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SlotRepository extends JpaRepository<AvailabilitySlot, Long> {

    List<AvailabilitySlot> findByDoctorIdAndStartTimeBetweenOrderByStartTime(Long doctorId, LocalDateTime from, LocalDateTime to);

    List<AvailabilitySlot> findByDoctorIdAndStatusAndStartTimeBetweenOrderByStartTime(Long doctorId, SlotStatus status,
                                                                                    LocalDateTime from, LocalDateTime to);

    Optional<AvailabilitySlot> findFirstByDoctorIdAndStatusAndStartTimeAfterOrderByStartTime(Long doctorId, SlotStatus status,
                                                                                            LocalDateTime after);

    long countByDoctorIdAndStatusAndStartTimeAfter(Long doctorId, SlotStatus status, LocalDateTime after);

    boolean existsByDoctorIdAndStartTimeLessThanAndEndTimeGreaterThan(Long doctorId, LocalDateTime end, LocalDateTime start);
}
