package com.skillcure.placements;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface JobOpportunityRepository extends JpaRepository<JobOpportunity, Long> {
    @Query("""
            SELECT j FROM JobOpportunity j
            JOIN FETCH j.company c
            WHERE j.isPublic = true AND c.approvedForPublic = true
            ORDER BY j.driveDate ASC
            """)
    List<JobOpportunity> findPublicJobs();
}

