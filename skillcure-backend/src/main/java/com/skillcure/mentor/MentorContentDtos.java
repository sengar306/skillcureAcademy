package com.skillcure.mentor;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

public final class MentorContentDtos {

    private MentorContentDtos() {}

    public record MentorNoteDto(
            Long id,
            String moduleName,
            String courseTitle,
            String title,
            String mentorName,
            String summary,
            String resourceUrl,
            String durationLabel,
            Instant createdAt
    ) {}

    public record CreateMentorNoteRequest(
            @NotBlank @Size(max = 100) String moduleName,
            @Size(max = 180) String courseTitle,
            @NotBlank @Size(max = 220) String title,
            @Size(max = 150) String mentorName,
            @Size(max = 1000) String summary,
            @Size(max = 500) String resourceUrl,
            @Size(max = 60) String durationLabel
    ) {}

    public record AptitudeQuestionDto(
            Long id,
            String question,
            List<String> options,
            int correctIndex,
            String explanation
    ) {}

    public record AptitudePaperDto(
            Long id,
            String title,
            String category,
            String difficulty,
            int durationMinutes,
            String companyTag,
            List<AptitudeQuestionDto> questions,
            Instant createdAt
    ) {}

    public record CreateQuestionRequest(
            @NotBlank @Size(max = 1000) String question,
            @NotBlank @Size(max = 350) String optionA,
            @NotBlank @Size(max = 350) String optionB,
            @NotBlank @Size(max = 350) String optionC,
            @NotBlank @Size(max = 350) String optionD,
            @Min(0) @Max(3) int correctIndex,
            @Size(max = 1000) String explanation
    ) {}

    public record CreateAptitudePaperRequest(
            @NotBlank @Size(max = 220) String title,
            @NotBlank @Size(max = 100) String category,
            @Size(max = 60) String difficulty,
            @Min(1) @Max(180) Integer durationMinutes,
            @Size(max = 180) String companyTag,
            List<CreateQuestionRequest> questions
    ) {}
}
