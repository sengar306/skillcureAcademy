package com.skillcure.placements;

import java.time.LocalDate;
import java.util.List;

public final class PlacementDtos {

    private PlacementDtos() {}

    public record PartnerDto(Long id, String name, String industry, String logoText) {
        public static PartnerDto from(Company c) {
            return new PartnerDto(c.getId(), c.getName(), c.getIndustry(), c.getLogoText());
        }
    }

    public record JobDriveDto(
            Long id,
            String companyName,
            String roleTitle,
            String location,
            String ctcRange,
            String eligibility,
            LocalDate driveDate
    ) {
        public static JobDriveDto from(JobOpportunity j) {
            return new JobDriveDto(
                    j.getId(),
                    j.getCompany().getName(),
                    j.getRoleTitle(),
                    j.getLocation(),
                    j.getCtcRange(),
                    j.getEligibility(),
                    j.getDriveDate()
            );
        }
    }

    public record TestimonialDto(
            Long id,
            String studentName,
            String courseTitle,
            String placedRole,
            String companyName,
            String quote,
            Integer rating
    ) {
        public static TestimonialDto from(Testimonial t) {
            return new TestimonialDto(
                    t.getId(),
                    t.getStudentName(),
                    t.getCourseTitle(),
                    t.getPlacedRole(),
                    t.getCompanyName(),
                    t.getQuote(),
                    t.getRating()
            );
        }
    }

    public record FaqDto(Long id, Long courseId, String category, String question, String answer) {
        public static FaqDto from(Faq f) {
            return new FaqDto(f.getId(), f.getCourseId(), f.getCategory(), f.getQuestion(), f.getAnswer());
        }
    }

    public record PlacedStudentDto(
            Long id,
            String studentName,
            String studentPhotoUrl,
            String companyName,
            String companyLogoUrl,
            String positionTitle,
            String courseTitle,
            String packageOffered,
            String quote,
            boolean published,
            Integer displayOrder
    ) {
        public static PlacedStudentDto from(PlacedStudent p) {
            return new PlacedStudentDto(
                    p.getId(),
                    p.getStudentName(),
                    p.getStudentPhotoUrl(),
                    p.getCompanyName(),
                    p.getCompanyLogoUrl(),
                    p.getPositionTitle(),
                    p.getCourseTitle(),
                    p.getPackageOffered(),
                    p.getQuote(),
                    Boolean.TRUE.equals(p.getPublished()),
                    p.getDisplayOrder()
            );
        }
    }

    public record PlacementHighlightsDto(
            List<PartnerDto> partners,
            List<JobDriveDto> hiringDrives,
            List<TestimonialDto> testimonials,
            List<PlacedStudentDto> placedStudents
    ) {}
}

