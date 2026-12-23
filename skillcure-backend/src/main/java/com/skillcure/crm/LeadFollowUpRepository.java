package com.skillcure.crm;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LeadFollowUpRepository extends JpaRepository<LeadFollowUp, Long> {

    @Query("""
            SELECT f FROM LeadFollowUp f
            JOIN FETCH f.lead l
            LEFT JOIN FETCH l.course c
            JOIN FETCH f.staff s
            WHERE f.lead.id = :leadId
            ORDER BY f.scheduledAt DESC
            """)
    List<LeadFollowUp> findByLeadIdWithDetails(@Param("leadId") Long leadId);

    @Query("""
            SELECT f FROM LeadFollowUp f
            JOIN FETCH f.lead l
            LEFT JOIN FETCH l.course c
            JOIN FETCH f.staff s
            ORDER BY f.scheduledAt ASC
            """)
    List<LeadFollowUp> findAllWithDetails();

    @Query("""
            SELECT f FROM LeadFollowUp f
            JOIN FETCH f.lead l
            LEFT JOIN FETCH l.course c
            JOIN FETCH f.staff s
            WHERE f.id = :id
            """)
    Optional<LeadFollowUp> findByIdWithDetails(@Param("id") Long id);

    Optional<LeadFollowUp> findTopByLeadIdAndStatusOrderByScheduledAtAsc(Long leadId, String status);

    long countByStatus(String status);
}
