package com.skillcure.meta;

import com.skillcure.common.response.ApiResponse;
import com.skillcure.crm.CrmDtos;
import com.skillcure.crm.CrmService;
import com.skillcure.leads.Lead;
import com.skillcure.security.CustomUserPrincipal;
import com.skillcure.users.User;
import com.skillcure.users.UserRepository;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/meta")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ADMIN')")
public class MetaAdminController {

    private final MetaWebhookService webhookService;
    private final MetaGraphClient graphClient;
    private final UserRepository userRepository;
    private final CrmService crmService;

    public MetaAdminController(
            MetaWebhookService webhookService,
            MetaGraphClient graphClient,
            UserRepository userRepository,
            CrmService crmService
    ) {
        this.webhookService = webhookService;
        this.graphClient = graphClient;
        this.userRepository = userRepository;
        this.crmService = crmService;
    }

    @GetMapping("/settings")
    public ApiResponse<MetaDtos.MetaSettingsDto> getSettings() {
        return ApiResponse.ok(webhookService.getSettingsDto());
    }

    @PutMapping("/settings")
    public ApiResponse<MetaDtos.MetaSettingsDto> updateSettings(
            @Valid @RequestBody MetaDtos.UpdateMetaSettingsRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        User actor = userRepository.findById(principal.getUserId()).orElse(null);
        return ApiResponse.ok("Meta integration settings updated.", webhookService.updateSettings(request, actor));
    }

    @PostMapping("/test-connection")
    public ApiResponse<MetaDtos.MetaConnectionTestResult> testConnection(
            @RequestParam(required = false) String pageId
    ) {
        return ApiResponse.ok(graphClient.testConnectivity(pageId));
    }

    @GetMapping("/logs")
    public ApiResponse<List<MetaDtos.WebhookLogDto>> listLogs() {
        return ApiResponse.ok(webhookService.listRecentLogs());
    }

    @PostMapping("/logs/{id}/retry")
    public ApiResponse<MetaDtos.WebhookLogDto> retryLog(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        User actor = userRepository.findById(principal.getUserId()).orElse(null);
        return ApiResponse.ok("Webhook event retried.", webhookService.retryWebhookLog(id, actor));
    }

    @PostMapping("/simulate")
    public ApiResponse<CrmDtos.CrmLeadDto> simulateLead(
            @Valid @RequestBody MetaDtos.SimulateWebhookLeadRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        User actor = userRepository.findById(principal.getUserId()).orElse(null);
        Lead saved = webhookService.simulateMetaLead(request, actor);
        return ApiResponse.ok("Simulated Meta lead created.", crmService.getLeadSummaryById(saved.getId(), principal));
    }
}
