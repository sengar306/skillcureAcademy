package com.skillcure.meta;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Queries Meta Graph API for leadgen details and connectivity verification with bounded retry on transient errors.
 */
@Service
public class MetaGraphClient {

    private static final Logger log = LoggerFactory.getLogger(MetaGraphClient.class);

    private final MetaProperties properties;
    private final ObjectMapper objectMapper;
    private RestClient restClient;

    @Autowired
    public MetaGraphClient(MetaProperties properties, ObjectMapper objectMapper, RestClient.Builder restClientBuilder) {
        this(properties, objectMapper, restClientBuilder.build());
    }

    MetaGraphClient(MetaProperties properties, ObjectMapper objectMapper, RestClient restClient) {
        this.properties = properties;
        this.objectMapper = objectMapper;
        this.restClient = restClient;
    }

    // Allows tests to bind MockRestServiceServer cleanly.
    void setRestClient(RestClient restClient) {
        this.restClient = restClient;
    }

    public MetaLeadDetails fetchLeadDetails(String leadgenId) {
        String accessToken = properties.getAccessToken();
        if (accessToken.isEmpty()) {
            throw new IllegalStateException("META_ACCESS_TOKEN is not configured on the server.");
        }

        String uri = UriComponentsBuilder
                .fromHttpUrl(properties.getGraphApiBaseUrl() + "/" + properties.getGraphApiVersion() + "/" + leadgenId)
                .queryParam("fields", "id,created_time,field_data,ad_id,adset_id,campaign_id,campaign_name,form_id,platform")
                .queryParam("access_token", accessToken)
                .build()
                .toUriString();

        String body = executeWithRetry(uri, leadgenId);
        return parseLeadDetails(leadgenId, body);
    }

    public MetaDtos.MetaConnectionTestResult testConnectivity(String pageIdOverride) {
        if (!properties.hasAccessToken()) {
            return new MetaDtos.MetaConnectionTestResult(false, null, null, "META_ACCESS_TOKEN is not configured on backend.");
        }
        String targetPage = (pageIdOverride != null && !pageIdOverride.isBlank())
                ? pageIdOverride.trim()
                : properties.getPageId();
        if (targetPage.isEmpty()) {
            targetPage = "me";
        }

        String uri = UriComponentsBuilder
                .fromHttpUrl(properties.getGraphApiBaseUrl() + "/" + properties.getGraphApiVersion() + "/" + targetPage)
                .queryParam("fields", "id,name")
                .queryParam("access_token", properties.getAccessToken())
                .build()
                .toUriString();

        try {
            String body = restClient.get().uri(uri).retrieve().body(String.class);
            JsonNode root = objectMapper.readTree(body);
            return new MetaDtos.MetaConnectionTestResult(
                    true,
                    root.path("id").asText(targetPage),
                    root.path("name").asText(null),
                    "Meta Graph API connectivity verified."
            );
        } catch (RestClientResponseException ex) {
            log.warn("Meta connectivity check failed HTTP {}: {}", ex.getStatusCode().value(), ex.getResponseBodyAsString());
            return new MetaDtos.MetaConnectionTestResult(
                    false,
                    targetPage,
                    null,
                    "Meta Graph API returned HTTP " + ex.getStatusCode().value()
            );
        } catch (Exception ex) {
            log.warn("Meta connectivity check failed: {}", ex.getMessage());
            return new MetaDtos.MetaConnectionTestResult(false, targetPage, null, "Unable to reach Meta Graph API: " + ex.getMessage());
        }
    }

    private String executeWithRetry(String uri, String leadgenId) {
        int maxAttempts = properties.getMaxRetries();
        RuntimeException lastEx = null;
        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                return restClient.get().uri(uri).retrieve().body(String.class);
            } catch (RestClientResponseException ex) {
                int code = ex.getStatusCode().value();
                boolean transientError = (code == 429 || code >= 500);
                if (!transientError || attempt == maxAttempts) {
                    throw new IllegalStateException(
                            "Meta Graph API returned HTTP " + code + " for leadgen_id " + leadgenId, ex);
                }
                lastEx = ex;
                log.warn("Transient Meta Graph API HTTP {} for {} (attempt {}/{})", code, leadgenId, attempt, maxAttempts);
            } catch (RestClientException ex) {
                if (attempt == maxAttempts) {
                    throw new IllegalStateException("Failed to call Meta Graph API for leadgen_id " + leadgenId, ex);
                }
                lastEx = ex;
                log.warn("Meta Graph API network error for {} (attempt {}/{}): {}", leadgenId, attempt, maxAttempts, ex.getMessage());
            }

            try {
                Thread.sleep(150L * attempt);
            } catch (InterruptedException ie) {
                Thread.currentThread().interrupt();
                throw new IllegalStateException("Interrupted while retrying Meta Graph API.", ie);
            }
        }
        throw new IllegalStateException("Meta Graph API retries exhausted for leadgen_id " + leadgenId, lastEx);
    }

    private MetaLeadDetails parseLeadDetails(String fallbackLeadId, String body) {
        try {
            JsonNode root = objectMapper.readTree(body);
            Map<String, String> fields = new LinkedHashMap<>();
            JsonNode fieldData = root.path("field_data");
            if (fieldData.isArray()) {
                for (JsonNode entry : fieldData) {
                    String name = entry.path("name").asText("").trim().toLowerCase();
                    JsonNode values = entry.path("values");
                    String val = (values.isArray() && !values.isEmpty()) ? values.get(0).asText("").trim() : "";
                    if (!name.isEmpty() && !val.isEmpty()) {
                        fields.put(name, val);
                    }
                }
            }

            String id = textOrNull(root.get("id"));
            Instant createdTime = null;
            String rawCreated = textOrNull(root.get("created_time"));
            if (rawCreated != null) {
                try {
                    createdTime = Instant.parse(rawCreated);
                } catch (Exception ignored) {
                    // Meta occasionally sends +0000 offset format; parse flexibly
                    try {
                        createdTime = java.time.OffsetDateTime.parse(
                                rawCreated.replaceFirst("([+-]\\d{2})(\\d{2})$", "$1:$2")
                        ).toInstant();
                    } catch (Exception ignored2) {
                        createdTime = Instant.now();
                    }
                }
            }

            String fullName = firstNonBlank(
                    fields.get("full_name"),
                    combineNames(fields.get("first_name"), fields.get("last_name")),
                    fields.get("name"),
                    "Meta Lead"
            );
            String phone = firstNonBlank(
                    fields.get("phone_number"),
                    fields.get("phone"),
                    fields.get("mobile"),
                    fields.get("whatsapp_number")
            );
            String email = firstNonBlank(fields.get("email"), fields.get("work_email"));
            String course = firstNonBlank(
                    fields.get("course"),
                    fields.get("course_interested"),
                    fields.get("interested_course"),
                    fields.get("program")
            );
            String platformRaw = textOrNull(root.get("platform"));
            String platform = normalizePlatform(platformRaw);

            return new MetaLeadDetails(
                    id != null ? id : fallbackLeadId,
                    fullName,
                    phone,
                    email,
                    course,
                    textOrNull(root.get("form_id")),
                    textOrNull(root.get("campaign_id")),
                    textOrNull(root.get("campaign_name")),
                    textOrNull(root.get("adset_id")),
                    textOrNull(root.get("ad_id")),
                    platform,
                    createdTime
            );
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to parse Meta Graph API lead payload.", ex);
        }
    }

    public static String normalizePlatform(String raw) {
        if (raw == null || raw.isBlank()) return "FACEBOOK";
        String upper = raw.trim().toUpperCase();
        if (upper.contains("IG") || upper.contains("INSTA")) return "INSTAGRAM";
        return "FACEBOOK";
    }

    private static String textOrNull(JsonNode node) {
        if (node == null || node.isNull()) return null;
        String s = node.asText("").trim();
        return s.isEmpty() ? null : s;
    }

    private static String combineNames(String first, String last) {
        String f = first == null ? "" : first.trim();
        String l = last == null ? "" : last.trim();
        String combined = (f + " " + l).trim();
        return combined.isEmpty() ? null : combined;
    }

    private static String firstNonBlank(String... candidates) {
        for (String c : candidates) {
            if (c != null && !c.isBlank()) return c.trim();
        }
        return null;
    }

    public record MetaLeadDetails(
            String leadId,
            String fullName,
            String phone,
            String email,
            String courseInterest,
            String formId,
            String campaignId,
            String campaignName,
            String adSetId,
            String adId,
            String platform,
            Instant createdTime
    ) {}
}
