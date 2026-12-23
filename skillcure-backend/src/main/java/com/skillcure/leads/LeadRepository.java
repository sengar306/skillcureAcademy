package com.skillcure.leads;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface LeadRepository extends JpaRepository<Lead, Long> {
    boolean existsByPhoneAndCreatedAtAfter(String phone, Instant since);

    boolean existsByMetaLeadId(String metaLeadId);

    Optional<Lead> findByMetaLeadId(String metaLeadId);

    @Query("""
            SELECT l FROM Lead l
            LEFT JOIN FETCH l.course c
            JOIN FETCH l.source s
            LEFT JOIN FETCH l.assignedToUser u
            LEFT JOIN FETCH l.manager m
            ORDER BY l.createdAt DESC
            """)
    List<Lead> findAllWithDetails();

    @Query("""
            SELECT l FROM Lead l
            LEFT JOIN FETCH l.course c
            JOIN FETCH l.source s
            LEFT JOIN FETCH l.assignedToUser u
            LEFT JOIN FETCH l.manager m
            WHERE l.id = :id
            """)
    Optional<Lead> findByIdWithDetails(@Param("id") Long id);

    long countByStatus(String status);

    long countByAssignedToUserIdAndStatusIn(Long userId, List<String> statuses);
}

