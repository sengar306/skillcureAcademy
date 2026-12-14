package com.skillcure.leads;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LeadSourceRepository extends JpaRepository<LeadSource, Long> {
    Optional<LeadSource> findByCode(String code);
}

