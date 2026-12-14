package com.skillcure.courses;

import jakarta.persistence.*;

@Entity
@Table(name = "course_topics")
public class CourseTopic {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "module_id", nullable = false)
    private CourseModule module;

    @Column(name = "topic_order", nullable = false)
    private Integer topicOrder;

    @Column(nullable = false, length = 250)
    private String title;

    public Long getId() { return id; }
    public CourseModule getModule() { return module; }
    public Integer getTopicOrder() { return topicOrder; }
    public String getTitle() { return title; }
}

