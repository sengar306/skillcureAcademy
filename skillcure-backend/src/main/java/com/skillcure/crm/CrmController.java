package com.skillcure.crm;

import com.skillcure.common.response.ApiResponse;
import com.skillcure.security.CustomUserPrincipal;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/crm")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'COUNSELLOR')")
public class CrmController {

    private final CrmService crmService;

    public CrmController(CrmService crmService) {
        this.crmService = crmService;
    }

    @GetMapping("/analytics")
    public ApiResponse<CrmDtos.CrmAnalyticsDto> analytics(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ApiResponse.ok(crmService.getAnalytics(principal));
    }

    @GetMapping("/leads")
    public ApiResponse<CrmDtos.LeadPageResponse> listLeads(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long assignedToUserId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo,
            @RequestParam(defaultValue = "all") String scope,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok(crmService.searchLeads(
                principal, search, courseId, platform, status, assignedToUserId,
                dateFrom, dateTo, scope, sortBy, sortDir, page, size
        ));
    }

    @PostMapping("/leads")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER')")
    public ApiResponse<CrmDtos.CrmLeadDto> createLead(
            @Valid @RequestBody CrmDtos.CreateManualLeadRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok("Lead created.", crmService.createManualLead(request, principal));
    }

    @GetMapping("/leads/{id}")
    public ApiResponse<CrmDtos.LeadDetailResponse> getLeadDetails(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok(crmService.getLeadDetails(id, principal));
    }

    @PatchMapping("/leads/{id}")
    public ApiResponse<CrmDtos.CrmLeadDto> updateLead(
            @PathVariable Long id,
            @Valid @RequestBody CrmDtos.UpdateCrmLeadRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok("Lead updated.", crmService.updateLead(id, request, principal));
    }

    @PostMapping("/leads/bulk-assign")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER')")
    public ApiResponse<Map<String, Integer>> bulkAssign(
            @Valid @RequestBody CrmDtos.BulkAssignRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        int updated = crmService.bulkAssignLeads(request, principal);
        return ApiResponse.ok("Assigned " + updated + " lead(s).", Map.of("assignedCount", updated));
    }

    @GetMapping("/leads/export")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER')")
    public ResponseEntity<String> exportCsv(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long assignedToUserId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo,
            @RequestParam(defaultValue = "all") String scope
    ) {
        String csv = crmService.exportLeadsCsv(
                principal, search, courseId, platform, status, assignedToUserId, dateFrom, dateTo, scope
        );
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"skillcure-leads.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=utf-8"))
                .body(csv);
    }

    @PostMapping("/leads/{id}/notes")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CrmDtos.LeadNoteDto> addNote(
            @PathVariable Long id,
            @Valid @RequestBody CrmDtos.CreateLeadNoteRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok("Note added.", crmService.addNote(id, request, principal));
    }

    @PostMapping("/leads/{id}/call")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CrmDtos.LeadDetailResponse> logCall(
            @PathVariable Long id,
            @Valid @RequestBody CrmDtos.LogCallRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok("Call & timeline updated.", crmService.logCall(id, request, principal));
    }

    @GetMapping("/follow-ups")
    public ApiResponse<List<CrmDtos.FollowUpDto>> listFollowUps(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(defaultValue = "ALL") String bucket
    ) {
        return ApiResponse.ok(crmService.listFollowUps(principal, bucket));
    }

    @PostMapping("/leads/{id}/follow-ups")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CrmDtos.FollowUpDto> scheduleFollowUp(
            @PathVariable Long id,
            @Valid @RequestBody CrmDtos.CreateFollowUpRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok("Follow-up scheduled.", crmService.scheduleFollowUp(id, request, principal));
    }

    @PatchMapping("/follow-ups/{id}")
    public ApiResponse<CrmDtos.FollowUpDto> updateFollowUp(
            @PathVariable Long id,
            @Valid @RequestBody CrmDtos.UpdateFollowUpRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok("Follow-up updated.", crmService.updateFollowUp(id, request, principal));
    }

    @GetMapping("/campaigns")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER')")
    public ApiResponse<List<CrmDtos.CampaignMetricDto>> listCampaigns(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok(crmService.getCampaignMetrics(principal));
    }

    @GetMapping("/counsellors")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER')")
    public ApiResponse<List<CrmDtos.CounsellorOptionDto>> listCounsellors(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok(crmService.listAssignableCounsellors(principal));
    }

    @GetMapping("/assignment-rules")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN', 'MANAGER')")
    public ApiResponse<CrmDtos.AssignmentRulesDto> getAssignmentRules(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok(crmService.getAssignmentRules(principal));
    }

    @PutMapping("/assignment-rules")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
    public ApiResponse<CrmDtos.AssignmentRulesDto> updateAssignmentRules(
            @Valid @RequestBody CrmDtos.UpdateAssignmentRulesRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok("Assignment rules updated.", crmService.updateAssignmentRules(request, principal));
    }
}
