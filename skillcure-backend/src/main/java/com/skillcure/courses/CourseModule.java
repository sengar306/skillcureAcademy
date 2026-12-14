package com.skillcure.courses;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "course_modules")
public class CourseModule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(name = "module_number", nullable = false)
    private Integer moduleNumber;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 500)
    private String summary;

    @Column(name = "duration_hours", nullable = false)
    private Integer durationHours = 0;

    @OneToMany(mappedBy = "module", fetch = FetchType.LAZY)
    @OrderBy("topicOrder ASC")
    private List<CourseTopic> topics = new ArrayList<>();

    public Long getId() { return id; }
    public Course getCourse() { return course; }
    public Integer getModuleNumber() { return moduleNumber; }
    public String getTitle() { return title; }
    public String getSummary() { return summary; }
    public Integer getDurationHours() { return durationHours; }
    public List<CourseTopic> getTopics() { return topics; }
}

