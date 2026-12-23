package com.skillcure.student;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StudentJobApplicationRepository extends JpaRepository<StudentJobApplication, Long> {

    @Query("""
            SELECT a FROM StudentJobApplication a
            JOIN FETCH a.jobOpportunity j
            JOIN FETCH j.company c
            WHERE a.studentUser.id = :studentUserId
            ORDER BY a.appliedAt DESC
            """)
    List<StudentJobApplication> findByStudentUserIdWithJob(@Param("studentUserId") Long studentUserId);

    @Query("""
            SELECT a FROM StudentJobApplication a
            JOIN FETCH a.studentUser u
            JOIN FETCH a.jobOpportunity j
            JOIN FETCH j.company c
            ORDER BY a.appliedAt DESC
            """)
    List<StudentJobApplication> findAllWithStudentAndJob();

    Optional<StudentJobApplication> findByStudentUserIdAndJobOpportunityId(Long studentUserId, Long jobId);
}

