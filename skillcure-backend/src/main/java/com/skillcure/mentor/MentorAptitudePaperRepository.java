package com.skillcure.mentor;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MentorAptitudePaperRepository extends JpaRepository<MentorAptitudePaper, Long> {
    List<MentorAptitudePaper> findAllByOrderByCreatedAtDesc();
}
