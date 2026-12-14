package com.skillcure.batches;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BatchRepository extends JpaRepository<Batch, Long> {

    @Query("""
            SELECT b FROM Batch b
            JOIN FETCH b.course c
            LEFT JOIN FETCH b.trainer t
            WHERE b.isPublic = true AND b.status = 'UPCOMING'
            ORDER BY b.startDate ASC
            """)
    List<Batch> findUpcomingPublicBatches();

    @Query("""
            SELECT b FROM Batch b
            JOIN FETCH b.course c
            LEFT JOIN FETCH b.trainer t
            WHERE b.isPublic = true AND c.id = :courseId
            ORDER BY b.startDate ASC
            """)
    List<Batch> findPublicBatchesByCourseId(@Param("courseId") Long courseId);
}

