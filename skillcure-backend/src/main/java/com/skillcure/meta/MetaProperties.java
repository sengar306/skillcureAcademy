package com.skillcure.meta;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class MetaProperties {

    private final String verifyToken;
    private final String appSecret;
    private final String accessToken;
    private final String pushApiKey;
    private final String pageId;
    private final String graphApiBaseUrl;
    private final String graphApiVersion;
    private final int maxRetries;
    private final int rateLimitPerMinute;

    public MetaProperties(
            @Value("${app.meta.verify-token:}") String verifyToken,
            @Value("${app.meta.app-secret:}") String appSecret,
            @Value("${app.meta.access-token:}") String accessToken,
            @Value("${app.meta.push-api-key:}") String pushApiKey,
            @Value("${app.meta.page-id:}") String pageId,
            @Value("${app.meta.graph-api-base-url:https://graph.facebook.com}") String graphApiBaseUrl,
            @Value("${app.meta.graph-api-version:v21.0}") String graphApiVersion,
            @Value("${app.meta.max-retries:3}") int maxRetries,
            @Value("${app.meta.rate-limit-per-minute:120}") int rateLimitPerMinute
    ) {
        this.verifyToken = trimOrEmpty(verifyToken);
        this.appSecret = trimOrEmpty(appSecret);
        this.accessToken = trimOrEmpty(accessToken);
        this.pushApiKey = trimOrEmpty(pushApiKey);
        this.pageId = trimOrEmpty(pageId);
        String base = trimOrEmpty(graphApiBaseUrl);
        if (base.isEmpty()) base = "https://graph.facebook.com";
        this.graphApiBaseUrl = base.endsWith("/") ? base.substring(0, base.length() - 1) : base;
        String ver = trimOrEmpty(graphApiVersion);
        this.graphApiVersion = ver.isEmpty() ? "v21.0" : ver;
        this.maxRetries = Math.max(1, maxRetries);
        this.rateLimitPerMinute = Math.max(10, rateLimitPerMinute);
    }

    public String getVerifyToken() { return verifyToken; }
    public String getAppSecret() { return appSecret; }
    public String getAccessToken() { return accessToken; }
    public String getPushApiKey() { return pushApiKey; }
    public String getPageId() { return pageId; }
    public String getGraphApiBaseUrl() { return graphApiBaseUrl; }
    public String getGraphApiVersion() { return graphApiVersion; }
    public int getMaxRetries() { return maxRetries; }
    public int getRateLimitPerMinute() { return rateLimitPerMinute; }

    public boolean hasVerifyToken() { return !verifyToken.isEmpty(); }
    public boolean hasAppSecret() { return !appSecret.isEmpty(); }
    public boolean hasAccessToken() { return !accessToken.isEmpty(); }
    public boolean hasPushApiKey() { return !pushApiKey.isEmpty(); }

    public String getMaskedAccessToken() {
        if (accessToken.isEmpty()) return "";
        if (accessToken.length() <= 10) return "********";
        return accessToken.substring(0, 6) + "..." + accessToken.substring(accessToken.length() - 4);
    }

    private static String trimOrEmpty(String v) {
        return v == null ? "" : v.trim();
    }
}
