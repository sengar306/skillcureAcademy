package com.skillcure.student;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StudentEnrollmentRepository extends JpaRepository<StudentEnrollment, Long> {

    @Query("""
            SELECT e FROM StudentEnrollment e
            JOIN FETCH e.course c
            JOIN FETCH c.category cat
            LEFT JOIN FETCH e.batch b
            LEFT JOIN FETCH b.trainer t
            WHERE e.studentUser.id = :studentUserId
            ORDER BY e.enrolledAt DESC
            """)
    List<StudentEnrollment> findByStudentUserIdWithDetails(@Param("studentUserId") Long studentUserId);

    Optional<StudentEnrollment> findByStudentUserIdAndCourseId(Long studentUserId, Long courseId);

    long countByStudentUserId(Long studentUserId);
}

