package com.skillcure.meta;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillcure.common.exception.RateLimitExceededException;
import com.skillcure.common.exception.ResourceNotFoundException;
import com.skillcure.courses.Course;
import com.skillcure.courses.CourseRepository;
import com.skillcure.crm.CrmAuditLog;
import com.skillcure.crm.CrmAuditLogRepository;
import com.skillcure.crm.LeadAssignmentService;
import com.skillcure.crm.LeadStatus;
import com.skillcure.leads.Lead;
import com.skillcure.leads.LeadRepository;
import com.skillcure.leads.LeadSource;
import com.skillcure.leads.LeadSourceRepository;
import com.skillcure.users.User;
import com.skillcure.users.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class MetaWebhookService {

    private static final Logger log = LoggerFactory.getLogger(MetaWebhookService.class);

    private final MetaProperties properties;
    private final MetaSignatureVerifier signatureVerifier;
    private final MetaGraphClient graphClient;
    private final MetaIntegrationSettingsRepository settingsRepository;
    private final MetaWebhookLogRepository webhookLogRepository;
    private final LeadRepository leadRepository;
    private final LeadSourceRepository leadSourceRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final LeadAssignmentService assignmentService;
    private final CrmAuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;
    private final Deque<Instant> webhookTimestamps = new ArrayDeque<>();

    public MetaWebhookService(
            MetaProperties properties,
            MetaSignatureVerifier signatureVerifier,
            MetaGraphClient graphClient,
            MetaIntegrationSettingsRepository settingsRepository,
            MetaWebhookLogRepository webhookLogRepository,
            LeadRepository leadRepository,
            LeadSourceRepository leadSourceRepository,
            CourseRepository courseRepository,
            UserRepository userRepository,
            LeadAssignmentService assignmentService,
            CrmAuditLogRepository auditLogRepository,
            ObjectMapper objectMapper
    ) {
        this.properties = properties;
        this.signatureVerifier = signatureVerifier;
        this.graphClient = graphClient;
        this.settingsRepository = settingsRepository;
        this.webhookLogRepository = webhookLogRepository;
        this.leadRepository = leadRepository;
        this.leadSourceRepository = leadSourceRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.assignmentService = assignmentService;
        this.auditLogRepository = auditLogRepository;
        this.objectMapper = objectMapper;
    }

    public String verifyWebhookSubscription(String mode, String verifyToken, String challenge) {
        if (!properties.hasVerifyToken()) {
            throw new IllegalStateException("META_VERIFY_TOKEN is not configured on the backend.");
        }
        if (!"subscribe".equals(mode) || verifyToken == null || challenge == null) {
            throw new AccessDeniedException("Invalid Meta webhook verification parameters.");
        }
        boolean matches = MessageDigest.isEqual(
                properties.getVerifyToken().getBytes(StandardCharsets.UTF_8),
                verifyToken.getBytes(StandardCharsets.UTF_8)
        );
        if (!matches) {
            throw new AccessDeniedException("Meta verify token mismatch.");
        }

        MetaIntegrationSettings settings = getOrCreateSettings();
        settings.setWebhookSubscribed(true);
        settings.setLastWebhookAt(Instant.now());
        settings.setLastWebhookError(null);
        settingsRepository.save(settings);

        return challenge;
    }

    @Transactional
    public MetaDtos.WebhookProcessSummary handleWebhookEvent(byte[] rawPayload, String signatureHeader) {
        checkWebhookRateLimit();

        if (!properties.hasAppSecret()) {
            throw new IllegalStateException("META_APP_SECRET is not configured on the backend.");
        }
        if (!signatureVerifier.isValidSignature(rawPayload, signatureHeader)) {
            logWebhookFailure(null, null, null, null, null, 403, "Invalid X-Hub-Signature-256 signature.",
                    new String(rawPayload != null ? rawPayload : new byte[0], StandardCharsets.UTF_8));
            throw new AccessDeniedException("Invalid Meta webhook signature.");
        }

        String rawText = new String(rawPayload, StandardCharsets.UTF_8);
        JsonNode root;
        try {
            root = objectMapper.readTree(rawText);
        } catch (Exception ex) {
            logWebhookFailure(null, null, null, null, null, 400, "Malformed JSON webhook payload.", rawText);
            throw new IllegalArgumentException("Malformed webhook JSON payload.");
        }

        MetaIntegrationSettings settings = getOrCreateSettings();
        settings.setLastWebhookAt(Instant.now());

        if (!Boolean.TRUE.equals(settings.getEnabled())) {
            logWebhookStatus(null, null, null, null, null, "IGNORED", 200, "Meta integration disabled in settings.", rawText);
            settingsRepository.save(settings);
            return new MetaDtos.WebhookProcessSummary(0, 0, 0, 0, List.of());
        }

        int received = 0;
        int created = 0;
        int duplicates = 0;
        int failed = 0;
        List<Long> createdIds = new ArrayList<>();

        JsonNode entries = root.path("entry");
        if (entries.isArray()) {
            for (JsonNode entry : entries) {
                String entryId = textOrNull(entry.get("id"));
                JsonNode changes = entry.path("changes");
                if (!changes.isArray()) continue;

                for (JsonNode change : changes) {
                    if (!"leadgen".equalsIgnoreCase(change.path("field").asText(""))) {
                        continue;
                    }
                    received++;
                    JsonNode value = change.path("value");
                    String leadgenId = textOrNull(value.get("leadgen_id"));
                    String pageId = firstNonBlank(textOrNull(value.get("page_id")), entryId);
                    String formId = textOrNull(value.get("form_id"));
                    String adgroupId = textOrNull(value.get("adgroup_id"));
                    String adId = textOrNull(value.get("ad_id"));
                    String eventId = entryId != null && leadgenId != null ? entryId + ":" + leadgenId : leadgenId;

                    if (leadgenId == null) {
                        failed++;
                        logWebhookFailure(eventId, null, pageId, formId, null, 400, "Missing leadgen_id in webhook value.", rawText);
                        continue;
                    }

                    if (leadRepository.existsByMetaLeadId(leadgenId)) {
                        duplicates++;
                        logWebhookStatus(eventId, leadgenId, pageId, formId, null, "DUPLICATE", 200, "Duplicate meta_lead_id ignored.", rawText);
                        continue;
                    }

                    try {
                        MetaGraphClient.MetaLeadDetails details = graphClient.fetchLeadDetails(leadgenId);
                        Lead saved = persistMetaLead(
                                details,
                                pageId,
                                formId,
                                adgroupId,
                                adId,
                                null
                        );
                        created++;
                        createdIds.add(saved.getId());
                        settings.setLastLeadReceivedAt(Instant.now());
                        settings.setLastWebhookError(null);
                        logWebhookStatus(eventId, leadgenId, pageId, details.formId() != null ? details.formId() : formId,
                                details.platform(), "PROCESSED", 200, null, rawText);
                    } catch (DataIntegrityViolationException dupEx) {
                        duplicates++;
                        logWebhookStatus(eventId, leadgenId, pageId, formId, null, "DUPLICATE", 200, "Duplicate meta_lead_id constraint prevented.", rawText);
                    } catch (Exception ex) {
                        failed++;
                        log.error("Failed processing Meta lead {}: {}", leadgenId, ex.getMessage());
                        settings.setLastWebhookError(truncate(ex.getMessage(), 950));
                        logWebhookFailure(eventId, leadgenId, pageId, formId, null, 502, ex.getMessage(), rawText);
                    }
                }
            }
        }

        settingsRepository.save(settings);
        return new MetaDtos.WebhookProcessSummary(received, created, duplicates, failed, createdIds);
    }

    @Transactional
    public MetaDtos.WebhookLogDto retryWebhookLog(Long logId, User actor) {
        MetaWebhookLog webhookLog = webhookLogRepository.findById(logId)
                .orElseThrow(() -> new ResourceNotFoundException("Webhook log not found."));

        String leadgenId = webhookLog.getMetaLeadId();
        if (leadgenId == null || leadgenId.isBlank()) {
            throw new IllegalArgumentException("This webhook log does not contain a metaLeadId to retry.");
        }

        webhookLog.setRetryCount(webhookLog.getRetryCount() + 1);
        if (leadRepository.existsByMetaLeadId(leadgenId)) {
            webhookLog.setProcessingStatus("DUPLICATE");
            webhookLog.setErrorMessage("Lead already exists in CRM.");
            webhookLog.setProcessedAt(Instant.now());
            return toLogDto(webhookLogRepository.save(webhookLog));
        }

        try {
            MetaGraphClient.MetaLeadDetails details = graphClient.fetchLeadDetails(leadgenId);
            Lead saved = persistMetaLead(details, webhookLog.getPageId(), webhookLog.getFormId(), null, null, actor);
            webhookLog.setProcessingStatus("PROCESSED");
            webhookLog.setHttpStatus(200);
            webhookLog.setErrorMessage(null);
            webhookLog.setPlatform(details.platform());
            webhookLog.setProcessedAt(Instant.now());

            MetaIntegrationSettings settings = getOrCreateSettings();
            settings.setLastLeadReceivedAt(Instant.now());
            settings.setLastWebhookError(null);
            settingsRepository.save(settings);

            log.info("Retried Meta webhook log {} -> created lead {}", logId, saved.getId());
        } catch (Exception ex) {
            webhookLog.setProcessingStatus("FAILED");
            webhookLog.setHttpStatus(502);
            webhookLog.setErrorMessage(truncate(ex.getMessage(), 950));
            webhookLog.setProcessedAt(Instant.now());
        }

        return toLogDto(webhookLogRepository.save(webhookLog));
    }

    @Transactional
    public Lead simulateMetaLead(MetaDtos.SimulateWebhookLeadRequest req, User actor) {
        String metaLeadId = req.metaLeadId().trim();
        if (leadRepository.existsByMetaLeadId(metaLeadId)) {
            throw new IllegalArgumentException("A lead with metaLeadId " + req.metaLeadId() + " already exists.");
        }
        String platform = MetaGraphClient.normalizePlatform(req.platform());
        MetaGraphClient.MetaLeadDetails details = buildLeadDetails(
                metaLeadId, req.fullName(), req.phone(), req.email(), req.courseInterest(),
                req.formId(), req.campaignId(), req.campaignName(), req.adSetId(), req.adId(), platform
        );
        Lead saved = persistMetaLead(details, req.pageId(), req.formId(), req.adSetId(), req.adId(), actor);
        logWebhookStatus("SIM:" + metaLeadId, metaLeadId, req.pageId(), req.formId(),
                platform, "PROCESSED", 200, "Simulated test webhook lead", null);

        MetaIntegrationSettings settings = getOrCreateSettings();
        settings.setLastWebhookAt(Instant.now());
        settings.setLastLeadReceivedAt(Instant.now());
        settingsRepository.save(settings);
        return saved;
    }

    @Transactional
    public MetaDtos.PushMetaLeadResponse pushMetaLead(
            MetaDtos.PushMetaLeadRequest req,
            String apiKeyHeader,
            String authorizationHeader
    ) {
        checkWebhookRateLimit();
        if (!properties.hasPushApiKey()) {
            throw new IllegalStateException("META_PUSH_API_KEY is not configured on the backend.");
        }

        String suppliedKey = extractPushKey(apiKeyHeader, authorizationHeader);
        if (suppliedKey == null || !MessageDigest.isEqual(
                properties.getPushApiKey().getBytes(StandardCharsets.UTF_8),
                suppliedKey.getBytes(StandardCharsets.UTF_8)
        )) {
            logWebhookFailure(null, req.metaLeadId(), req.pageId(), req.formId(),
                    MetaGraphClient.normalizePlatform(req.platform()), 403,
                    "Invalid Meta push API key.", "POST /api/v1/webhooks/meta/push");
            throw new AccessDeniedException("Invalid Meta push API key.");
        }

        String platform = MetaGraphClient.normalizePlatform(req.platform());
        String metaLeadId = (req.metaLeadId() != null && !req.metaLeadId().isBlank())
                ? req.metaLeadId().trim()
                : "PUSH-" + UUID.randomUUID();

        Lead existing = leadRepository.findByMetaLeadId(metaLeadId).orElse(null);
        if (existing != null) {
            logWebhookStatus("PUSH:" + metaLeadId, metaLeadId, req.pageId(), req.formId(),
                    platform, "DUPLICATE", 200, "Duplicate metaLeadId ignored.", null);
            return new MetaDtos.PushMetaLeadResponse(
                    existing.getId(),
                    metaLeadId,
                    existing.getPlatform() != null ? existing.getPlatform() : platform,
                    true,
                    existing.getAssignedToUser() != null ? existing.getAssignedToUser().getFullName() : null
            );
        }

        MetaGraphClient.MetaLeadDetails details = buildLeadDetails(
                metaLeadId, req.fullName(), req.phone(), req.email(), req.courseInterest(),
                req.formId(), req.campaignId(), req.campaignName(), req.adSetId(), req.adId(), platform
        );
        Lead saved = persistMetaLead(details, req.pageId(), req.formId(), req.adSetId(), req.adId(), null);
        logWebhookStatus("PUSH:" + metaLeadId, metaLeadId, req.pageId(), req.formId(),
                platform, "PROCESSED", 201, null, null);

        MetaIntegrationSettings settings = getOrCreateSettings();
        settings.setLastWebhookAt(Instant.now());
        settings.setLastLeadReceivedAt(Instant.now());
        settings.setLastWebhookError(null);
        settingsRepository.save(settings);

        return new MetaDtos.PushMetaLeadResponse(
                saved.getId(),
                saved.getMetaLeadId(),
                saved.getPlatform(),
                false,
                saved.getAssignedToUser() != null ? saved.getAssignedToUser().getFullName() : null
        );
    }

    private static MetaGraphClient.MetaLeadDetails buildLeadDetails(
            String metaLeadId,
            String fullName,
            String phone,
            String email,
            String courseInterest,
            String formId,
            String campaignId,
            String campaignName,
            String adSetId,
            String adId,
            String platform
    ) {
        return new MetaGraphClient.MetaLeadDetails(
                metaLeadId,
                fullName.trim(),
                phone.trim(),
                email != null && !email.isBlank() ? email.trim() : null,
                courseInterest,
                formId,
                campaignId,
                campaignName,
                adSetId,
                adId,
                platform,
                Instant.now()
        );
    }

    private static String extractPushKey(String apiKeyHeader, String authorizationHeader) {
        if (apiKeyHeader != null && !apiKeyHeader.isBlank()) {
            return apiKeyHeader.trim();
        }
        if (authorizationHeader != null && authorizationHeader.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return authorizationHeader.substring(7).trim();
        }
        return null;
    }

    @Transactional(readOnly = true)
    public MetaDtos.MetaSettingsDto getSettingsDto() {
        MetaIntegrationSettings s = getOrCreateSettings();
        String effectivePageId = (s.getPageId() != null && !s.getPageId().isBlank()) ? s.getPageId() : properties.getPageId();
        return new MetaDtos.MetaSettingsDto(
                Boolean.TRUE.equals(s.getEnabled()),
                effectivePageId,
                s.getPageName(),
                s.getFormIds(),
                Boolean.TRUE.equals(s.getWebhookSubscribed()),
                Boolean.TRUE.equals(s.getRoundRobinEnabled()),
                s.getDefaultAssigneeUser() != null ? s.getDefaultAssigneeUser().getId() : null,
                s.getDefaultAssigneeUser() != null ? s.getDefaultAssigneeUser().getFullName() : null,
                properties.hasVerifyToken(),
                properties.hasAppSecret(),
                properties.hasAccessToken(),
                properties.hasPushApiKey(),
                properties.getMaskedAccessToken(),
                properties.getGraphApiVersion(),
                "/api/v1/webhooks/meta",
                "/api/v1/webhooks/meta/push",
                s.getLastWebhookAt(),
                s.getLastWebhookError(),
                s.getLastLeadReceivedAt()
        );
    }

    @Transactional
    public MetaDtos.MetaSettingsDto updateSettings(MetaDtos.UpdateMetaSettingsRequest req, User actor) {
        MetaIntegrationSettings s = getOrCreateSettings();
        if (req.enabled() != null) s.setEnabled(req.enabled());
        if (req.pageId() != null) s.setPageId(blankToNull(req.pageId()));
        if (req.pageName() != null) s.setPageName(blankToNull(req.pageName()));
        if (req.formIds() != null) s.setFormIds(blankToNull(req.formIds()));
        if (req.webhookSubscribed() != null) s.setWebhookSubscribed(req.webhookSubscribed());
        if (req.roundRobinEnabled() != null) s.setRoundRobinEnabled(req.roundRobinEnabled());
        if (req.defaultAssigneeUserId() != null) {
            User u = userRepository.findById(req.defaultAssigneeUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("Default assignee user not found."));
            s.setDefaultAssigneeUser(u);
        } else if (Boolean.FALSE.equals(req.roundRobinEnabled())) {
            // Keep existing default assignee unless explicitly cleared via -1 or null
        }
        s.setUpdatedByUser(actor);
        settingsRepository.save(s);

        CrmAuditLog audit = new CrmAuditLog();
        audit.setStaff(actor);
        audit.setAction("META_SETTINGS_UPDATED");
        audit.setEntityType("META_SETTINGS");
        audit.setEntityId(1L);
        audit.setDetails("Updated Meta integration settings (enabled=" + s.getEnabled()
                + ", roundRobin=" + s.getRoundRobinEnabled() + ")");
        auditLogRepository.save(audit);

        return getSettingsDto();
    }

    @Transactional(readOnly = true)
    public List<MetaDtos.WebhookLogDto> listRecentLogs() {
        return webhookLogRepository.findTop50ByOrderByReceivedAtDesc().stream()
                .map(MetaWebhookService::toLogDto)
                .toList();
    }

    private Lead persistMetaLead(
            MetaGraphClient.MetaLeadDetails details,
            String fallbackPageId,
            String fallbackFormId,
            String fallbackAdSetId,
            String fallbackAdId,
            User actor
    ) {
        String platform = MetaGraphClient.normalizePlatform(details.platform());
        String sourceCode = "INSTAGRAM".equals(platform) ? "META_INSTAGRAM" : "META_FACEBOOK";
        LeadSource source = leadSourceRepository.findByCode(sourceCode)
                .orElseGet(() -> leadSourceRepository.findByCode("WEBSITE_GENERAL")
                        .orElseThrow(() -> new IllegalStateException("Lead sources not seeded.")));

        Course matchedCourse = matchCourse(details.courseInterest());

        Lead lead = new Lead();
        lead.setMetaLeadId(details.leadId());
        lead.setPlatform(platform);
        lead.setFullName(details.fullName() != null ? details.fullName() : "Meta Lead");
        lead.setPhone(normalizePhone(details.phone()));
        lead.setEmail(details.email());
        lead.setCourse(matchedCourse);
        lead.setCourseInterestText(details.courseInterest());
        lead.setSource(source);
        lead.setStatus(LeadStatus.NEW);
        lead.setConsentStatus(true);
        lead.setPageId(firstNonBlank(fallbackPageId, properties.getPageId()));
        lead.setFormId(firstNonBlank(details.formId(), fallbackFormId));
        lead.setCampaignId(details.campaignId());
        lead.setCampaignName(details.campaignName());
        lead.setAdSetId(firstNonBlank(details.adSetId(), fallbackAdSetId));
        lead.setAdId(firstNonBlank(details.adId(), fallbackAdId));
        lead.setMetaCreatedAt(details.createdTime() != null ? details.createdTime() : Instant.now());
        lead.setUtmSource(platform.toLowerCase(Locale.ROOT));
        lead.setUtmMedium("paid_social");
        lead.setUtmCampaign(firstNonBlank(details.campaignName(), details.campaignId()));

        assignmentService.autoAssignNewLead(lead);
        Lead saved = leadRepository.save(lead);

        CrmAuditLog audit = new CrmAuditLog();
        audit.setStaff(actor);
        audit.setAction("META_LEAD_RECEIVED");
        audit.setEntityType("LEAD");
        audit.setEntityId(saved.getId());
        audit.setDetails("Imported from " + platform + " Lead Ads (metaLeadId=" + saved.getMetaLeadId() + ")"
                + (saved.getAssignedToUser() != null ? ", auto-assigned to " + saved.getAssignedToUser().getFullName() : ""));
        auditLogRepository.save(audit);

        return saved;
    }

    private Course matchCourse(String courseInterest) {
        if (courseInterest == null || courseInterest.isBlank()) {
            return null;
        }
        String q = courseInterest.trim().toLowerCase(Locale.ROOT);
        return courseRepository.findAll().stream()
                .filter(c -> c.getTitle().toLowerCase(Locale.ROOT).contains(q)
                        || q.contains(c.getTitle().toLowerCase(Locale.ROOT))
                        || c.getSlug().replace('-', ' ').contains(q))
                .findFirst()
                .orElse(null);
    }

    private MetaIntegrationSettings getOrCreateSettings() {
        return settingsRepository.findById(1L).orElseGet(() -> {
            MetaIntegrationSettings created = new MetaIntegrationSettings();
            created.setId(1L);
            created.setEnabled(true);
            created.setRoundRobinEnabled(true);
            return settingsRepository.save(created);
        });
    }

    private void checkWebhookRateLimit() {
        Instant now = Instant.now();
        Instant cutoff = now.minusSeconds(60);
        synchronized (webhookTimestamps) {
            while (!webhookTimestamps.isEmpty() && webhookTimestamps.peekFirst().isBefore(cutoff)) {
                webhookTimestamps.pollFirst();
            }
            if (webhookTimestamps.size() >= properties.getRateLimitPerMinute()) {
                throw new RateLimitExceededException("Meta webhook rate limit exceeded.");
            }
            webhookTimestamps.addLast(now);
        }
    }

    private void logWebhookFailure(
            String eventId,
            String metaLeadId,
            String pageId,
            String formId,
            String platform,
            int httpStatus,
            String errorMessage,
            String rawPayload
    ) {
        logWebhookStatus(eventId, metaLeadId, pageId, formId, platform, "FAILED", httpStatus, errorMessage, rawPayload);
    }

    private void logWebhookStatus(
            String eventId,
            String metaLeadId,
            String pageId,
            String formId,
            String platform,
            String status,
            int httpStatus,
            String errorMessage,
            String rawPayload
    ) {
        MetaWebhookLog entry = new MetaWebhookLog();
        entry.setEventId(eventId);
        entry.setMetaLeadId(metaLeadId);
        entry.setPageId(pageId);
        entry.setFormId(formId);
        entry.setPlatform(platform);
        entry.setProcessingStatus(status);
        entry.setHttpStatus(httpStatus);
        entry.setErrorMessage(truncate(errorMessage, 950));
        entry.setRawPayload(truncate(rawPayload, 4000));
        entry.setProcessedAt(Instant.now());
        webhookLogRepository.save(entry);
    }

    private static MetaDtos.WebhookLogDto toLogDto(MetaWebhookLog l) {
        return new MetaDtos.WebhookLogDto(
                l.getId(),
                l.getEventId(),
                l.getMetaLeadId(),
                l.getPageId(),
                l.getFormId(),
                l.getPlatform(),
                l.getProcessingStatus(),
                l.getHttpStatus(),
                l.getErrorMessage(),
                l.getRetryCount() == null ? 0 : l.getRetryCount(),
                l.getReceivedAt(),
                l.getProcessedAt()
        );
    }

    private static String normalizePhone(String raw) {
        if (raw == null || raw.isBlank()) {
            return "NOT_PROVIDED";
        }
        return raw.replaceAll("[^0-9+]", "");
    }

    private static String textOrNull(JsonNode node) {
        if (node == null || node.isNull()) return null;
        String s = node.asText("").trim();
        return s.isEmpty() ? null : s;
    }

    private static String firstNonBlank(String a, String b) {
        if (a != null && !a.isBlank()) return a.trim();
        if (b != null && !b.isBlank()) return b.trim();
        return null;
    }

    private static String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }

    private static String truncate(String s, int max) {
        if (s == null) return null;
        return s.length() <= max ? s : s.substring(0, max);
    }
}
