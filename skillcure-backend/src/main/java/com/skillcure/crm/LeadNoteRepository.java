package com.skillcure.crm;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LeadNoteRepository extends JpaRepository<LeadNote, Long> {

    @Query("""
            SELECT n FROM LeadNote n
            JOIN FETCH n.staff s
            WHERE n.lead.id = :leadId
            ORDER BY n.createdAt DESC
            """)
    List<LeadNote> findByLeadIdWithStaff(@Param("leadId") Long leadId);
}
