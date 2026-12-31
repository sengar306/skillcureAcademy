package com.skillcure.mentor;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MentorNoteRepository extends JpaRepository<MentorNote, Long> {
    List<MentorNote> findAllByOrderByCreatedAtDesc();
}
