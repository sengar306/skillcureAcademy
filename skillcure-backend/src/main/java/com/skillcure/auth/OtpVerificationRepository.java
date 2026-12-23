package com.skillcure.auth;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Optional;

public interface OtpVerificationRepository extends JpaRepository<OtpVerification, Long> {
    Optional<OtpVerification> findTopByPhoneAndVerifiedAtIsNullOrderByCreatedAtDesc(String phone);
    long countByPhoneAndCreatedAtAfter(String phone, Instant after);

    Optional<OtpVerification> findTopByEmailIgnoreCaseAndVerifiedAtIsNullOrderByCreatedAtDesc(String email);
    long countByEmailIgnoreCaseAndCreatedAtAfter(String email, Instant after);
}

