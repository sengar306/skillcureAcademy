package com.skillcure.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class FirebaseProperties {

    private final boolean enabled;
    private final String projectId;
    private final String apiKey;
    private final String authDomain;
    private final String storageBucket;
    private final String messagingSenderId;
    private final String appId;

    public FirebaseProperties(
            @Value("${app.firebase.enabled:false}") boolean enabled,
            @Value("${app.firebase.project-id:}") String projectId,
            @Value("${app.firebase.api-key:}") String apiKey,
            @Value("${app.firebase.auth-domain:}") String authDomain,
            @Value("${app.firebase.storage-bucket:}") String storageBucket,
            @Value("${app.firebase.messaging-sender-id:}") String messagingSenderId,
            @Value("${app.firebase.app-id:}") String appId
    ) {
        this.enabled = enabled;
        this.projectId = projectId != null ? projectId.trim() : "";
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.authDomain = authDomain != null ? authDomain.trim() : "";
        this.storageBucket = storageBucket != null ? storageBucket.trim() : "";
        this.messagingSenderId = messagingSenderId != null ? messagingSenderId.trim() : "";
        this.appId = appId != null ? appId.trim() : "";
    }

    public boolean isConfiguredForClient() {
        return enabled && !projectId.isEmpty() && !apiKey.isEmpty() && !appId.isEmpty();
    }

    public boolean isEnabled() { return enabled; }
    public String getProjectId() { return projectId; }
    public String getApiKey() { return apiKey; }
    public String getAuthDomain() { return authDomain; }
    public String getStorageBucket() { return storageBucket; }
    public String getMessagingSenderId() { return messagingSenderId; }
    public String getAppId() { return appId; }
}
