package com.skillcure.admin;

import com.skillcure.student.StudentDtos;
import com.skillcure.student.StudentStatus;
import com.skillcure.users.Role;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class AdminDtos {

    private AdminDtos() {}

    public record StaffUserDto(
            Long id,
            String fullName,
            String email,
            String phone,
            Role role,
            boolean active,
            boolean availableForAssignment,
            Long managerId,
            String managerName,
            Instant lastLoginAt,
            Instant createdAt
    ) {}

    public record CreateStaffRequest(
            @NotBlank @Size(max = 150) String fullName,
            @NotBlank @Email @Size(max = 180) String email,
            @Size(max = 30) String phone,
            @NotBlank @Size(min = 6, max = 100) String password,
            @NotNull Role role,
            Boolean availableForAssignment,
            Long managerId
    ) {}

    public record UpdateStaffRequest(
            Role role,
            Boolean active,
            @Size(max = 150) String fullName,
            Boolean availableForAssignment,
            Long managerId
    ) {}

    public record LeadDto(
            Long id,
            String fullName,
            String phone,
            String email,
            Long courseId,
            String courseTitle,
            String sourceName,
            String status,
            String remarks,
            Long assignedToUserId,
            String assignedToName,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record UpdateLeadRequest(
            @Size(max = 50) String status,
            String remarks,
            Long assignedToUserId
    ) {}

    public record AdminStudentDto(
            Long userId,
            String phone,
            boolean active,
            boolean onboardingCompleted,
            String fullName,
            String email,
            String city,
            String collegeName,
            String degree,
            Integer graduationYear,
            StudentStatus currentStatus,
            Integer experienceYears,
            String currentCompany,
            String interestedCourseTitle,
            String careerTrack,
            String resumeUrl,
            String resumeFileName,
            List<StudentDtos.EnrollmentDto> enrollments,
            Instant createdAt
    ) {}

    public record UpsertEnrollmentRequest(
            @NotNull Long courseId,
            Long batchId,
            @Size(max = 40) String enrollmentStatus,
            @Min(0) @Max(100) Integer progressPercent,
            @Min(0) @Max(100) Integer attendancePercent
    ) {}

    public record AdminCourseDto(
            Long id,
            Long categoryId,
            String categoryName,
            String title,
            String slug,
            String shortDescription,
            String duration,
            String deliveryMode,
            String level,
            BigDecimal publishedFee,
            boolean popular,
            boolean published
    ) {}

    public record CreateCourseRequest(
            @NotNull Long categoryId,
            Long trainerId,
            @NotBlank @Size(max = 200) String title,
            @NotBlank @Size(max = 220) String slug,
            @NotBlank @Size(max = 500) String shortDescription,
            @NotBlank String overview,
            @NotBlank @Size(max = 100) String duration,
            @NotBlank @Size(max = 50) String deliveryMode,
            @NotBlank @Size(max = 50) String level,
            @NotNull @DecimalMin("0.0") BigDecimal publishedFee,
            Boolean popular,
            Boolean published
    ) {}

    public record UpdateCourseRequest(
            Long categoryId,
            String title,
            String shortDescription,
            String overview,
            String duration,
            String deliveryMode,
            String level,
            BigDecimal publishedFee,
            Boolean popular,
            Boolean published
    ) {}

    public record AdminBatchDto(
            Long id,
            Long courseId,
            String courseTitle,
            Long trainerId,
            String trainerName,
            String batchCode,
            String batchName,
            LocalDate startDate,
            LocalDate endDate,
            String scheduleText,
            String deliveryMode,
            String centreName,
            Integer capacity,
            Integer seatsRemaining,
            String status,
            boolean isPublic
    ) {}

    public record CreateBatchRequest(
            @NotNull Long courseId,
            Long trainerId,
            @NotBlank @Size(max = 60) String batchCode,
            @NotBlank @Size(max = 160) String batchName,
            @NotNull LocalDate startDate,
            LocalDate endDate,
            @NotBlank @Size(max = 200) String scheduleText,
            @NotBlank @Size(max = 50) String deliveryMode,
            @NotBlank @Size(max = 120) String centreName,
            @Min(1) Integer capacity,
            @Size(max = 40) String status,
            Boolean isPublic
    ) {}

    public record UpdateBatchRequest(
            String batchName,
            LocalDate startDate,
            String scheduleText,
            Integer seatsRemaining,
            String status,
            Boolean isPublic
    ) {}

    public record AdminJobDto(
            Long id,
            Long companyId,
            String companyName,
            String roleTitle,
            String location,
            String ctcRange,
            String eligibility,
            LocalDate driveDate,
            boolean isPublic
    ) {}

    public record CreateJobRequest(
            @NotNull Long companyId,
            @NotBlank @Size(max = 180) String roleTitle,
            @NotBlank @Size(max = 120) String location,
            @Size(max = 80) String ctcRange,
            @Size(max = 300) String eligibility,
            LocalDate driveDate,
            Boolean isPublic
    ) {}

    public record AdminJobApplicationDto(
            Long id,
            Long studentUserId,
            String studentName,
            String studentPhone,
            String studentEmail,
            Long jobId,
            String companyName,
            String roleTitle,
            String status,
            String notes,
            Instant appliedAt
    ) {}

    public record UpdateApplicationRequest(
            @NotBlank @Size(max = 40) String status,
            @Size(max = 500) String notes
    ) {}

    public record SavePlacedStudentRequest(
            @NotBlank @Size(max = 150) String studentName,
            @Size(max = 500) String studentPhotoUrl,
            @NotBlank @Size(max = 160) String companyName,
            @Size(max = 500) String companyLogoUrl,
            @NotBlank @Size(max = 180) String positionTitle,
            @Size(max = 180) String courseTitle,
            @Size(max = 80) String packageOffered,
            @Size(max = 1000) String quote,
            Boolean published,
            Integer displayOrder
    ) {}

    public record TogglePublishRequest(
            @NotNull Boolean published
    ) {}

    public record PlacementMediaUploadDto(
            String url,
            String fileName
    ) {}

    public record DashboardSummaryDto(
            Role role,
            List<String> allowedModules,
            long totalLeads,
            long newLeads,
            long totalStudents,
            long onboardedStudents,
            long totalEnrollments,
            long publishedCourses,
            long upcomingBatches,
            long activeJobDrives,
            long totalJobApplications,
            long totalStaff,
            List<LeadDto> recentLeads,
            List<AdminJobApplicationDto> recentApplications
    ) {}
}

