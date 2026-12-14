package com.skillcure.placements;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface CompanyRepository extends JpaRepository<Company, Long> {
    List<Company> findByApprovedForPublicTrueOrderByDisplayOrderAsc();
}

