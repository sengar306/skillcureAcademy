package com.skillcure.admin;

import com.skillcure.common.response.ApiResponse;
import com.skillcure.security.CustomUserPrincipal;
import com.skillcure.student.StudentDtos;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ApiResponse<AdminDtos.DashboardSummaryDto> dashboard(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ApiResponse.ok(adminService.getDashboardSummary(principal.getRole()));
    }

    @GetMapping("/staff")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER')")
    public ApiResponse<List<AdminDtos.StaffUserDto>> listStaff() {
        return ApiResponse.ok(adminService.listStaff());
    }

    @PostMapping("/staff")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public ApiResponse<AdminDtos.StaffUserDto> createStaff(
            @Valid @RequestBody AdminDtos.CreateStaffRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok("Staff account created.", adminService.createStaff(request, principal.getRole()));
    }

    @PatchMapping("/staff/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public ApiResponse<AdminDtos.StaffUserDto> updateStaff(
            @PathVariable Long id,
            @Valid @RequestBody AdminDtos.UpdateStaffRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok("Staff account updated.", adminService.updateStaff(id, request, principal.getUserId(), principal.getRole()));
    }

    @GetMapping("/leads")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'COUNSELLOR')")
    public ApiResponse<List<AdminDtos.LeadDto>> listLeads(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long assignedToUserId
    ) {
        return ApiResponse.ok(adminService.listLeads(status, assignedToUserId));
    }

    @PatchMapping("/leads/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'COUNSELLOR')")
    public ApiResponse<AdminDtos.LeadDto> updateLead(
            @PathVariable Long id,
            @Valid @RequestBody AdminDtos.UpdateLeadRequest request
    ) {
        return ApiResponse.ok("Lead updated.", adminService.updateLead(id, request));
    }

    @GetMapping("/students")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'COUNSELLOR', 'TRAINER', 'PLACEMENT_MANAGER')")
    public ApiResponse<List<AdminDtos.AdminStudentDto>> listStudents() {
        return ApiResponse.ok(adminService.listStudents());
    }

    @PostMapping("/students/{studentId}/enrollments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'TRAINER')")
    public ApiResponse<StudentDtos.EnrollmentDto> upsertEnrollment(
            @PathVariable Long studentId,
            @Valid @RequestBody AdminDtos.UpsertEnrollmentRequest request
    ) {
        return ApiResponse.ok("Enrollment updated.", adminService.upsertStudentEnrollment(studentId, request));
    }

    @GetMapping("/courses")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'TRAINER', 'COUNSELLOR')")
    public ApiResponse<List<AdminDtos.AdminCourseDto>> listCourses() {
        return ApiResponse.ok(adminService.listAllCourses());
    }

    @PostMapping("/courses")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public ApiResponse<AdminDtos.AdminCourseDto> createCourse(@Valid @RequestBody AdminDtos.CreateCourseRequest request) {
        return ApiResponse.ok("Course created.", adminService.createCourse(request));
    }

    @PatchMapping("/courses/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'TRAINER')")
    public ApiResponse<AdminDtos.AdminCourseDto> updateCourse(
            @PathVariable Long id,
            @Valid @RequestBody AdminDtos.UpdateCourseRequest request
    ) {
        return ApiResponse.ok("Course updated.", adminService.updateCourse(id, request));
    }

    @GetMapping("/batches")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'TRAINER', 'COUNSELLOR')")
    public ApiResponse<List<AdminDtos.AdminBatchDto>> listBatches() {
        return ApiResponse.ok(adminService.listAllBatches());
    }

    @PostMapping("/batches")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'TRAINER')")
    public ApiResponse<AdminDtos.AdminBatchDto> createBatch(@Valid @RequestBody AdminDtos.CreateBatchRequest request) {
        return ApiResponse.ok("Batch created.", adminService.createBatch(request));
    }

    @PatchMapping("/batches/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'TRAINER')")
    public ApiResponse<AdminDtos.AdminBatchDto> updateBatch(
            @PathVariable Long id,
            @Valid @RequestBody AdminDtos.UpdateBatchRequest request
    ) {
        return ApiResponse.ok("Batch updated.", adminService.updateBatch(id, request));
    }

    @GetMapping("/placements/jobs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PLACEMENT_MANAGER')")
    public ApiResponse<List<AdminDtos.AdminJobDto>> listJobs() {
        return ApiResponse.ok(adminService.listAllJobs());
    }

    @PostMapping("/placements/jobs")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PLACEMENT_MANAGER')")
    public ApiResponse<AdminDtos.AdminJobDto> createJob(@Valid @RequestBody AdminDtos.CreateJobRequest request) {
        return ApiResponse.ok("Hiring drive created.", adminService.createJob(request));
    }

    @GetMapping("/placements/applications")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PLACEMENT_MANAGER')")
    public ApiResponse<List<AdminDtos.AdminJobApplicationDto>> listApplications() {
        return ApiResponse.ok(adminService.listJobApplications());
    }

    @PatchMapping("/placements/applications/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'PLACEMENT_MANAGER')")
    public ApiResponse<AdminDtos.AdminJobApplicationDto> updateApplication(
            @PathVariable Long id,
            @Valid @RequestBody AdminDtos.UpdateApplicationRequest request
    ) {
        return ApiResponse.ok("Application updated.", adminService.updateApplication(id, request));
    }
}

