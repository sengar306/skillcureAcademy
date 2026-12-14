package com.skillcure.placements;

import jakarta.persistence.*;

@Entity
@Table(name = "testimonials")
public class Testimonial {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_name", nullable = false, length = 150)
    private String studentName;

    @Column(name = "course_title", nullable = false, length = 180)
    private String courseTitle;

    @Column(name = "placed_role", length = 180)
    private String placedRole;

    @Column(name = "company_name", length = 160)
    private String companyName;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String quote;

    @Column(nullable = false)
    private Integer rating = 5;

    @Column(name = "has_consent", nullable = false)
    private Boolean hasConsent = true;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    public Long getId() { return id; }
    public String getStudentName() { return studentName; }
    public String getCourseTitle() { return courseTitle; }
    public String getPlacedRole() { return placedRole; }
    public String getCompanyName() { return companyName; }
    public String getQuote() { return quote; }
    public Integer getRating() { return rating; }
    public Boolean getHasConsent() { return hasConsent; }
    public Integer getDisplayOrder() { return displayOrder; }
}

