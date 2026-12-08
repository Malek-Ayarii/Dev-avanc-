package com.medical.doctor.repository;

import com.medical.doctor.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    Optional<Doctor> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    @Query("""
            select d from Doctor d
            where (:specialty is null or lower(d.specialty) = lower(:specialty))
              and (:q is null
                   or lower(concat(d.firstName, ' ', d.lastName)) like lower(concat('%', :q, '%'))
                   or lower(d.specialty) like lower(concat('%', :q, '%'))
                   or lower(d.city) like lower(concat('%', :q, '%')))
            order by d.lastName
            """)
    List<Doctor> search(@Param("specialty") String specialty, @Param("q") String q);

    @Query("select distinct d.specialty from Doctor d order by d.specialty")
    List<String> findAllSpecialties();
}
