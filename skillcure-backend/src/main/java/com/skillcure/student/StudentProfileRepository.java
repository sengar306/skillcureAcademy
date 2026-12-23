package com.skillcure.student;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {

    @Query("""
            SELECT sp FROM StudentProfile sp
            JOIN FETCH sp.user u
            LEFT JOIN FETCH sp.interestedCourse c
            WHERE u.id = :userId
            """)
    Optional<StudentProfile> findByUserIdWithCourse(@Param("userId") Long userId);

    @Query("""
            SELECT sp FROM StudentProfile sp
            JOIN FETCH sp.user u
            LEFT JOIN FETCH sp.interestedCourse c
            ORDER BY sp.createdAt DESC
            """)
    List<StudentProfile> findAllWithUserAndCourse();
}

