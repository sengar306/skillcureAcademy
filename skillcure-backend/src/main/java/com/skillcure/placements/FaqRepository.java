package com.skillcure.placements;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FaqRepository extends JpaRepository<Faq, Long> {
    List<Faq> findByPublishedTrueAndCourseIdIsNullOrderByDisplayOrderAsc();
    List<Faq> findByPublishedTrueAndCourseIdOrderByDisplayOrderAsc(Long courseId);
    List<Faq> findByPublishedTrueOrderByDisplayOrderAsc();
}

