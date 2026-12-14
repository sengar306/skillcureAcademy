package com.skillcure.courses;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseCategoryRepository extends JpaRepository<CourseCategory, Long> {
    List<CourseCategory> findByActiveTrueOrderByDisplayOrderAsc();
}

