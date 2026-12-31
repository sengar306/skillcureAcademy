package com.skillcure.student;

import com.skillcure.batches.BatchDtos;
import com.skillcure.courses.CourseDtos;
import jakarta.validation.constraints.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class StudentDtos {

    private StudentDtos() {}

    public record OnboardingRequest(
            @NotBlank(message = "Full name is required")
            @Size(max = 150)
            String fullName,

            @NotBlank(message = "Email is required")
            @Email(message = "Please enter a valid email address")
            @Size(max = 180)
            String email,

            @NotBlank(message = "City is required")
            @Size(max = 120)
            String city,

            boolean whatsappConsent,

            @Size(max = 200)
            String collegeName,

            @Size(max = 120)
            String degree,

            @Min(value = 1990, message = "Enter a valid graduation year")
            @Max(value = 2035, message = "Enter a valid graduation year")
            Integer graduationYear,

            @NotNull(message = "Current status is required")
            StudentStatus currentStatus,

            @Min(0) @Max(40)
            Integer experienceYears,

            @Size(max = 160)
            String currentCompany,

            Long interestedCourseId,

            @Size(max = 160)
            String careerTrack,

            @Size(max = 500)
            String resumeUrl,

            @Size(max = 255)
            String resumeFileName
    ) {}

    public record StudentProfileDto(
            Long userId,
            String phone,
            boolean onboardingCompleted,
            String fullName,
            String email,
            String city,
            boolean whatsappConsent,
            String collegeName,
            String degree,
            Integer graduationYear,
            StudentStatus currentStatus,
            Integer experienceYears,
            String currentCompany,
            Long interestedCourseId,
            String interestedCourseTitle,
            String careerTrack,
            String resumeUrl,
            String resumeFileName
    ) {}

    public record EnrollmentDto(
            Long id,
            Long courseId,
            String courseTitle,
            String courseSlug,
            String categoryName,
            String deliveryMode,
            String duration,
            Long batchId,
            String batchCode,
            String batchName,
            String scheduleText,
            String trainerName,
            String enrollmentStatus,
            int progressPercent,
            int attendancePercent,
            Instant enrolledAt
    ) {}

    public record StudentJobDto(
            Long jobId,
            String companyName,
            String companyIndustry,
            String roleTitle,
            String location,
            String ctcRange,
            String eligibility,
            LocalDate driveDate,
            boolean applied,
            String applicationStatus,
            Instant appliedAt
    ) {}

    public record DashboardStatsDto(
            int enrolledCoursesCount,
            int averageProgressPercent,
            int averageAttendancePercent,
            int jobApplicationsCount,
            int profileCompletionPercent
    ) {}

    public record StudentDashboardDto(
            StudentProfileDto profile,
            DashboardStatsDto stats,
            List<EnrollmentDto> enrollments,
            List<CourseDtos.CourseSummaryDto> recommendedCourses,
            List<BatchDtos.PublicBatchDto> upcomingBatches,
            List<StudentJobDto> placementDrives
    ) {}

    public record ResumeUploadResponse(
            String resumeUrl,
            String resumeFileName
    ) {}

    public record CourseInterestRequest(
            Long courseId,
            @Size(max = 160)
            String courseSlug,
            @Size(max = 160)
            String courseTitle,
            @Size(max = 160)
            String preferredMode,
            @Size(max = 500)
            String note
    ) {}

    public record CourseInterestResponse(
            StudentProfileDto profile,
            Long leadId,
            String message
    ) {}
}

