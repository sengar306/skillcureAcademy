package com.skillcure.leads;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;

public interface LeadRepository extends JpaRepository<Lead, Long> {
    boolean existsByPhoneAndCreatedAtAfter(String phone, Instant since);
}

