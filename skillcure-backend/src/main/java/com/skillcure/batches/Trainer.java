package com.skillcure.batches;

import jakarta.persistence.*;

@Entity
@Table(name = "trainers")
public class Trainer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(nullable = false, length = 200)
    private String headline;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "experience_years", nullable = false)
    private Integer experienceYears = 0;

    @Column(length = 200)
    private String specialization;

    @Column(name = "is_public", nullable = false)
    private Boolean isPublic = true;

    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public String getHeadline() { return headline; }
    public String getBio() { return bio; }
    public Integer getExperienceYears() { return experienceYears; }
    public String getSpecialization() { return specialization; }
    public Boolean getIsPublic() { return isPublic; }
}

