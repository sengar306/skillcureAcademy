package com.skillcure.meta;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class MetaDtos {

    private MetaDtos() {}

    public record MetaSettingsDto(
            boolean enabled,
            String pageId,
            String pageName,
            String formIds,
            boolean webhookSubscribed,
            boolean roundRobinEnabled,
            Long defaultAssigneeUserId,
            String defaultAssigneeName,
            boolean verifyTokenConfigured,
            boolean appSecretConfigured,
            boolean accessTokenConfigured,
            boolean pushApiKeyConfigured,
            String maskedAccessToken,
            String graphApiVersion,
            String webhookEndpointPath,
            String pushEndpointPath,
            Instant lastWebhookAt,
            String lastWebhookError,
            Instant lastLeadReceivedAt
    ) {}

    public record UpdateMetaSettingsRequest(
            Boolean enabled,
            @Size(max = 100) String pageId,
            @Size(max = 200) String pageName,
            @Size(max = 1000) String formIds,
            Boolean webhookSubscribed,
            Boolean roundRobinEnabled,
            Long defaultAssigneeUserId
    ) {}

    public record MetaConnectionTestResult(
            boolean connected,
            String pageId,
            String pageName,
            String message
    ) {}

    public record WebhookLogDto(
            Long id,
            String eventId,
            String metaLeadId,
            String pageId,
            String formId,
            String platform,
            String processingStatus,
            Integer httpStatus,
            String errorMessage,
            int retryCount,
            Instant receivedAt,
            Instant processedAt
    ) {}

    public record SimulateWebhookLeadRequest(
            @NotBlank @Size(max = 120) String metaLeadId,
            @NotBlank @Size(max = 150) String fullName,
            @NotBlank @Size(max = 30) String phone,
            @Size(max = 180) String email,
            @Size(max = 200) String courseInterest,
            @Size(max = 40) String platform,
            @Size(max = 100) String pageId,
            @Size(max = 100) String formId,
            @Size(max = 100) String campaignId,
            @Size(max = 200) String campaignName,
            @Size(max = 100) String adSetId,
            @Size(max = 100) String adId
    ) {}

    public record WebhookProcessSummary(
            int receivedEvents,
            int createdLeads,
            int duplicateLeads,
            int failedEvents,
            List<Long> createdLeadIds
    ) {}

    public record PushMetaLeadRequest(
            @NotBlank(message = "Full name is required") @Size(max = 150) String fullName,
            @NotBlank(message = "Phone number is required") @Size(max = 30) String phone,
            @Size(max = 180) String email,
            @Size(max = 200) String courseInterest,
            @Size(max = 40) String platform,
            @Size(max = 120) String metaLeadId,
            @Size(max = 100) String pageId,
            @Size(max = 100) String formId,
            @Size(max = 100) String campaignId,
            @Size(max = 200) String campaignName,
            @Size(max = 100) String adSetId,
            @Size(max = 100) String adId
    ) {}

    public record PushMetaLeadResponse(
            Long leadId,
            String metaLeadId,
            String platform,
            boolean duplicate,
            String assignedToName
    ) {}
}
