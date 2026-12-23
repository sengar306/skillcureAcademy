package com.skillcure.crm;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CrmAuditLogRepository extends JpaRepository<CrmAuditLog, Long> {

    @Query("""
            SELECT a FROM CrmAuditLog a
            LEFT JOIN FETCH a.staff s
            WHERE a.entityType = :entityType AND a.entityId = :entityId
            ORDER BY a.createdAt DESC
            """)
    List<CrmAuditLog> findByEntityOrderByCreatedAtDesc(
            @Param("entityType") String entityType,
            @Param("entityId") Long entityId
    );
}
