package com.skillcure.placements;

import jakarta.persistence.*;

@Entity
@Table(name = "faqs")
public class Faq {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "course_id")
    private Long courseId;

    @Column(nullable = false, length = 80)
    private String category = "GENERAL";

    @Column(nullable = false, length = 400)
    private String question;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String answer;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @Column(name = "is_published", nullable = false)
    private Boolean published = true;

    public Long getId() { return id; }
    public Long getCourseId() { return courseId; }
    public String getCategory() { return category; }
    public String getQuestion() { return question; }
    public String getAnswer() { return answer; }
    public Integer getDisplayOrder() { return displayOrder; }
    public Boolean getPublished() { return published; }
}

