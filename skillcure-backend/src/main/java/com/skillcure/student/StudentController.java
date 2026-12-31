package com.skillcure.student;

import com.skillcure.common.response.ApiResponse;
import com.skillcure.security.CustomUserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/student")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping("/profile")
    public ApiResponse<StudentDtos.StudentProfileDto> getProfile(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ApiResponse.ok(studentService.getProfile(principal.getUserId()));
    }

    @PutMapping("/onboarding")
    public ApiResponse<StudentDtos.StudentProfileDto> completeOnboarding(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody StudentDtos.OnboardingRequest request
    ) {
        return ApiResponse.ok("Student profile saved successfully.", studentService.completeOnboarding(principal.getUserId(), request));
    }

    @PostMapping("/resume")
    public ApiResponse<StudentDtos.ResumeUploadResponse> uploadResume(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam("file") MultipartFile file
    ) {
        return ApiResponse.ok("Resume uploaded successfully.", studentService.uploadResume(principal.getUserId(), file));
    }

    @GetMapping("/dashboard")
    public ApiResponse<StudentDtos.StudentDashboardDto> getDashboard(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ApiResponse.ok(studentService.getDashboard(principal.getUserId()));
    }

    @PostMapping("/enrollments/{courseId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<StudentDtos.EnrollmentDto> enrollInCourse(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long courseId
    ) {
        return ApiResponse.ok("Enrolled successfully.", studentService.enrollInCourse(principal.getUserId(), courseId));
    }

    @PostMapping("/interests")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<StudentDtos.CourseInterestResponse> saveCourseInterest(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody StudentDtos.CourseInterestRequest request
    ) {
        StudentDtos.CourseInterestResponse resp = studentService.saveCourseInterest(principal.getUserId(), request);
        return ApiResponse.ok(resp.message(), resp);
    }

    @PostMapping("/jobs/{jobId}/apply")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<StudentDtos.StudentJobDto> applyToJob(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long jobId
    ) {
        return ApiResponse.ok("Application submitted successfully.", studentService.applyToJob(principal.getUserId(), jobId));
    }

    @GetMapping("/applications")
    public ApiResponse<List<StudentDtos.StudentJobDto>> getApplications(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ApiResponse.ok(studentService.getMyApplications(principal.getUserId()));
    }
}

