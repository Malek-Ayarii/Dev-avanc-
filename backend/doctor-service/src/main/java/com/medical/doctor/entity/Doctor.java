package com.medical.doctor.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "doctors")
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Same email as the auth-service account: this is the link between the two services. */
    @Column(nullable = false, unique = true)
    private String email;

    private Long userId;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false)
    private String specialty;

    private String city;
    private String address;
    private String phone;

    @Column(length = 1000)
    private String bio;

    private Integer consultationFee;
    private Integer yearsOfExperience;
    private String languages;
    private Double rating;

    public Doctor() {
    }

    public Doctor(String email, String firstName, String lastName, String specialty, String city, String address,
                  String phone, String bio, Integer consultationFee, Integer yearsOfExperience, String languages, Double rating) {
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.specialty = specialty;
        this.city = city;
        this.address = address;
        this.phone = phone;
        this.bio = bio;
        this.consultationFee = consultationFee;
        this.yearsOfExperience = yearsOfExperience;
        this.languages = languages;
        this.rating = rating;
    }

    public String getFullName() {
        return firstName + " " + lastName;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getSpecialty() { return specialty; }
    public void setSpecialty(String specialty) { this.specialty = specialty; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
    public Integer getConsultationFee() { return consultationFee; }
    public void setConsultationFee(Integer consultationFee) { this.consultationFee = consultationFee; }
    public Integer getYearsOfExperience() { return yearsOfExperience; }
    public void setYearsOfExperience(Integer yearsOfExperience) { this.yearsOfExperience = yearsOfExperience; }
    public String getLanguages() { return languages; }
    public void setLanguages(String languages) { this.languages = languages; }
    public Double getRating() { return rating; }
    public void setRating(Double rating) { this.rating = rating; }
}
