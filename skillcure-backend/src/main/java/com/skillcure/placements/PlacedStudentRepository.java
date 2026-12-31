package com.skillcure.placements;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlacedStudentRepository extends JpaRepository<PlacedStudent, Long> {
    List<PlacedStudent> findByPublishedTrueOrderByDisplayOrderAscIdDesc();
    List<PlacedStudent> findAllByOrderByDisplayOrderAscIdDesc();
}
