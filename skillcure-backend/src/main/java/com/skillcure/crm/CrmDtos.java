package com.skillcure.crm;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class CrmDtos {

    private CrmDtos() {}

    public record CrmLeadDto(
            Long id,
            String metaLeadId,
            String fullName,
            String phone,
            String email,
            Long courseId,
            String courseInterest,
            String sourceCode,
            String sourceName,
            String platform,
            String pageId,
            String formId,
            String campaignId,
            String campaignName,
            String adSetId,
            String adId,
            Long assignedToUserId,
            String assignedToName,
            Long managerId,
            String managerName,
            String status,
            String remarks,
            Instant nextFollowUpAt,
            Instant lastContactedAt,
            Instant metaCreatedAt,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record LeadPageResponse(
            List<CrmLeadDto> items,
            long totalElements,
            int page,
            int size,
            int totalPages
    ) {}

    public record CreateManualLeadRequest(
            @NotBlank @Size(max = 150) String fullName,
            @NotBlank @Size(max = 30) String phone,
            @Size(max = 180) String email,
            Long courseId,
            @Size(max = 200) String courseInterest,
            @Size(max = 40) String platform,
            @Size(max = 200) String campaignName,
            Long assignedToUserId,
            @Size(max = 1000) String remarks
    ) {}

    public record UpdateCrmLeadRequest(
            @Size(max = 150) String fullName,
            @Size(max = 30) String phone,
            @Size(max = 180) String email,
            Long courseId,
            @Size(max = 200) String courseInterest,
            @Size(max = 50) String status,
            String remarks,
            Long assignedToUserId,
            Boolean clearAssignee
    ) {}

    public record BulkAssignRequest(
            @NotEmpty List<Long> leadIds,
            @NotNull Long assignedToUserId
    ) {}

    public record LeadNoteDto(
            Long id,
            Long leadId,
            Long staffId,
            String staffName,
            String note,
            boolean isInternal,
            Instant createdAt
    ) {}

    public record CreateLeadNoteRequest(
            @NotBlank @Size(max = 2000) String note,
            Boolean isInternal
    ) {}

    public record LogCallRequest(
            @NotBlank @Size(max = 80) String outcome,
            @Size(max = 2000) String remark,
            @Size(max = 50) String status,
            Instant nextFollowUpAt,
            @Size(max = 1000) String followUpNotes
    ) {}

    public record FollowUpDto(
            Long id,
            Long leadId,
            String leadName,
            String leadPhone,
            String courseInterest,
            String leadStatus,
            Long staffId,
            String staffName,
            Instant scheduledAt,
            String notes,
            String status,
            Instant completedAt,
            Instant createdAt
    ) {}

    public record CreateFollowUpRequest(
            @NotNull Instant scheduledAt,
            @Size(max = 1000) String notes,
            Long staffId
    ) {}

    public record UpdateFollowUpRequest(
            Instant scheduledAt,
            @Size(max = 1000) String notes,
            @Size(max = 30) String status
    ) {}

    public record AuditLogDto(
            Long id,
            Long staffId,
            String staffName,
            String action,
            String entityType,
            Long entityId,
            String details,
            Instant createdAt
    ) {}

    public record LeadDetailResponse(
            CrmLeadDto lead,
            List<LeadNoteDto> notes,
            List<FollowUpDto> followUps,
            List<AuditLogDto> auditLogs
    ) {}

    public record DateCountPoint(String date, long count) {}

    public record LabelCountPoint(String label, long count) {}

    public record CampaignMetricDto(
            String campaignId,
            String campaignName,
            String platform,
            long totalLeads,
            long interestedLeads,
            long convertedLeads,
            double conversionRatePercent
    ) {}

    public record StaffPerformanceDto(
            Long staffId,
            String staffName,
            String role,
            boolean available,
            long totalAssigned,
            long contactedOrInterested,
            long converted,
            double conversionRatePercent
    ) {}

    public record CrmAnalyticsDto(
            long totalLeads,
            long newLeads,
            long contactedLeads,
            long interestedLeads,
            long convertedLeads,
            long lostLeads,
            long todayLeads,
            long pendingFollowUps,
            long overdueFollowUps,
            long todayFollowUps,
            List<DateCountPoint> leadsByDate,
            List<LabelCountPoint> platformDistribution,
            List<LabelCountPoint> statusDistribution,
            List<CampaignMetricDto> campaignPerformance,
            List<StaffPerformanceDto> staffConversion
    ) {}

    public record CounsellorOptionDto(
            Long id,
            String fullName,
            String email,
            String role,
            boolean availableForAssignment,
            Long managerId,
            String managerName,
            long openLeadsCount
    ) {}

    public record AssignmentRulesDto(
            boolean roundRobinEnabled,
            Long defaultAssigneeUserId,
            String defaultAssigneeName,
            List<CounsellorOptionDto> counsellors
    ) {}

    public record UpdateAssignmentRulesRequest(
            Boolean roundRobinEnabled,
            Long defaultAssigneeUserId
    ) {}
}
