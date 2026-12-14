package com.skillcure.courses;

import com.skillcure.batches.Trainer;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "courses")
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private CourseCategory category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "trainer_id")
    private Trainer trainer;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, unique = true, length = 220)
    private String slug;

    @Column(name = "short_description", nullable = false, length = 500)
    private String shortDescription;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String overview;

    @Column(nullable = false, length = 100)
    private String duration;

    @Column(name = "delivery_mode", nullable = false, length = 50)
    private String deliveryMode;

    @Column(nullable = false, length = 50)
    private String level;

    @Column(name = "published_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal publishedFee;

    @Column(length = 400)
    private String eligibility;

    @Column(name = "certification_details", length = 400)
    private String certificationDetails;

    @Column(name = "learning_outcomes", columnDefinition = "TEXT")
    private String learningOutcomes;

    @Column(name = "projects_summary", columnDefinition = "TEXT")
    private String projectsSummary;

    @Column(name = "brochure_url", length = 500)
    private String brochureUrl;

    @Column(name = "is_popular", nullable = false)
    private Boolean popular = false;

    @Column(name = "is_published", nullable = false)
    private Boolean published = true;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @OneToMany(mappedBy = "course", fetch = FetchType.LAZY)
    @OrderBy("moduleNumber ASC")
    private List<CourseModule> modules = new ArrayList<>();

    public Long getId() { return id; }
    public CourseCategory getCategory() { return category; }
    public Trainer getTrainer() { return trainer; }
    public String getTitle() { return title; }
    public String getSlug() { return slug; }
    public String getShortDescription() { return shortDescription; }
    public String getOverview() { return overview; }
    public String getDuration() { return duration; }
    public String getDeliveryMode() { return deliveryMode; }
    public String getLevel() { return level; }
    public BigDecimal getPublishedFee() { return publishedFee; }
    public String getEligibility() { return eligibility; }
    public String getCertificationDetails() { return certificationDetails; }
    public String getLearningOutcomes() { return learningOutcomes; }
    public String getProjectsSummary() { return projectsSummary; }
    public String getBrochureUrl() { return brochureUrl; }
    public Boolean getPopular() { return popular; }
    public Boolean getPublished() { return published; }
    public Integer getDisplayOrder() { return displayOrder; }
    public List<CourseModule> getModules() { return modules; }
}

