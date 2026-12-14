package com.skillcure.courses;

import com.skillcure.batches.BatchDtos;
import com.skillcure.placements.Faq;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

public final class CourseDtos {

    private CourseDtos() {}

    public record CategoryDto(
            Long id,
            String name,
            String slug,
            String description
    ) {
        public static CategoryDto from(CourseCategory cat) {
            return new CategoryDto(cat.getId(), cat.getName(), cat.getSlug(), cat.getDescription());
        }
    }

    public record CourseSummaryDto(
            Long id,
            String title,
            String slug,
            String shortDescription,
            String duration,
            String deliveryMode,
            String level,
            BigDecimal publishedFee,
            boolean popular,
            String categoryName,
            String categorySlug,
            String brochureUrl
    ) {
        public static CourseSummaryDto from(Course c) {
            return new CourseSummaryDto(
                    c.getId(),
                    c.getTitle(),
                    c.getSlug(),
                    c.getShortDescription(),
                    c.getDuration(),
                    c.getDeliveryMode(),
                    c.getLevel(),
                    c.getPublishedFee(),
                    Boolean.TRUE.equals(c.getPopular()),
                    c.getCategory().getName(),
                    c.getCategory().getSlug(),
                    c.getBrochureUrl()
            );
        }
    }

    public record TrainerDto(
            Long id,
            String fullName,
            String headline,
            String bio,
            Integer experienceYears,
            String specialization
    ) {}

    public record ModuleDto(
            Long id,
            Integer moduleNumber,
            String title,
            String summary,
            Integer durationHours,
            List<String> topics
    ) {
        public static ModuleDto from(CourseModule m) {
            return new ModuleDto(
                    m.getId(),
                    m.getModuleNumber(),
                    m.getTitle(),
                    m.getSummary(),
                    m.getDurationHours(),
                    m.getTopics().stream().map(CourseTopic::getTitle).toList()
            );
        }
    }

    public record CourseFaqDto(Long id, String question, String answer) {
        public static CourseFaqDto from(Faq faq) {
            return new CourseFaqDto(faq.getId(), faq.getQuestion(), faq.getAnswer());
        }
    }

    public record CourseDetailDto(
            Long id,
            String title,
            String slug,
            String shortDescription,
            String overview,
            String duration,
            String deliveryMode,
            String level,
            BigDecimal publishedFee,
            String eligibility,
            String certificationDetails,
            List<String> learningOutcomes,
            String projectsSummary,
            String brochureUrl,
            String categoryName,
            String categorySlug,
            TrainerDto trainer,
            List<ModuleDto> modules,
            List<BatchDtos.PublicBatchDto> upcomingBatches,
            List<CourseFaqDto> faqs
    ) {
        public static CourseDetailDto from(
                Course c,
                List<BatchDtos.PublicBatchDto> batches,
                List<Faq> faqs
        ) {
            List<String> outcomes = c.getLearningOutcomes() == null
                    ? List.of()
                    : Arrays.stream(c.getLearningOutcomes().split("\\|"))
                            .map(String::trim)
                            .filter(s -> !s.isEmpty())
                            .toList();

            TrainerDto trainerDto = (c.getTrainer() != null && Boolean.TRUE.equals(c.getTrainer().getIsPublic()))
                    ? new TrainerDto(
                            c.getTrainer().getId(),
                            c.getTrainer().getFullName(),
                            c.getTrainer().getHeadline(),
                            c.getTrainer().getBio(),
                            c.getTrainer().getExperienceYears(),
                            c.getTrainer().getSpecialization())
                    : null;

            return new CourseDetailDto(
                    c.getId(),
                    c.getTitle(),
                    c.getSlug(),
                    c.getShortDescription(),
                    c.getOverview(),
                    c.getDuration(),
                    c.getDeliveryMode(),
                    c.getLevel(),
                    c.getPublishedFee(),
                    c.getEligibility(),
                    c.getCertificationDetails(),
                    outcomes,
                    c.getProjectsSummary(),
                    c.getBrochureUrl(),
                    c.getCategory().getName(),
                    c.getCategory().getSlug(),
                    trainerDto,
                    c.getModules().stream().map(ModuleDto::from).toList(),
                    batches,
                    faqs.stream().map(CourseFaqDto::from).toList()
            );
        }
    }
}

