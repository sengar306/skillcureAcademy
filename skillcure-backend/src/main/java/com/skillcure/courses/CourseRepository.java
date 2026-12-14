package com.skillcure.courses;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {

    @Query("""
            SELECT c FROM Course c
            JOIN FETCH c.category cat
            LEFT JOIN FETCH c.trainer tr
            WHERE c.published = true
              AND (:categorySlug IS NULL OR cat.slug = :categorySlug)
              AND (:mode IS NULL OR LOWER(c.deliveryMode) LIKE LOWER(CONCAT('%', :mode, '%')))
              AND (:level IS NULL OR LOWER(c.level) LIKE LOWER(CONCAT('%', :level, '%')))
              AND (:search IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(c.shortDescription) LIKE LOWER(CONCAT('%', :search, '%')))
              AND (:popularOnly = false OR c.popular = true)
            ORDER BY c.displayOrder ASC, c.id ASC
            """)
    List<Course> searchPublishedCourses(
            @Param("categorySlug") String categorySlug,
            @Param("mode") String mode,
            @Param("level") String level,
            @Param("search") String search,
            @Param("popularOnly") boolean popularOnly
    );

    @Query("""
            SELECT DISTINCT c FROM Course c
            JOIN FETCH c.category
            LEFT JOIN FETCH c.trainer
            WHERE c.slug = :slug AND c.published = true
            """)
    Optional<Course> findPublishedBySlug(@Param("slug") String slug);
}

