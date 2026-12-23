package com.skillcure.users;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    Optional<User> findByPhone(String phone);
    List<User> findAllByUserTypeOrderByCreatedAtDesc(UserType userType);
    List<User> findAllByUserTypeAndRoleAndIsActiveTrueAndAvailableForAssignmentTrueOrderByIdAsc(UserType userType, Role role);
    List<User> findAllByManagerId(Long managerId);
    long countByUserType(UserType userType);
}

