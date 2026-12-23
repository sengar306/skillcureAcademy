package com.skillcure.auth;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StaffPasswordResetRepository extends JpaRepository<StaffPasswordReset, Long> {
    Optional<StaffPasswordReset> findTopByUserIdAndUsedAtIsNullOrderByCreatedAtDesc(Long userId);
}
