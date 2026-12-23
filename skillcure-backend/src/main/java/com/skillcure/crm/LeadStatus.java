package com.skillcure.crm;

import java.util.Set;

public final class LeadStatus {

    public static final String NEW = "NEW";
    public static final String NOT_CONTACTED = "NOT_CONTACTED";
    public static final String CONTACTED = "CONTACTED";
    public static final String INTERESTED = "INTERESTED";
    public static final String FOLLOW_UP_REQUIRED = "FOLLOW_UP_REQUIRED";
    public static final String ADMISSION_IN_PROGRESS = "ADMISSION_IN_PROGRESS";
    public static final String CONVERTED = "CONVERTED";
    public static final String NOT_INTERESTED = "NOT_INTERESTED";
    public static final String LOST = "LOST";

    public static final Set<String> VALID_STATUSES = Set.of(
            NEW,
            NOT_CONTACTED,
            CONTACTED,
            INTERESTED,
            FOLLOW_UP_REQUIRED,
            ADMISSION_IN_PROGRESS,
            CONVERTED,
            NOT_INTERESTED,
            LOST,
            "DUPLICATE",
            "COUNSELLING_SCHEDULED",
            "CLOSED"
    );

    public static final Set<String> OPEN_STATUSES = Set.of(
            NEW,
            NOT_CONTACTED,
            CONTACTED,
            INTERESTED,
            FOLLOW_UP_REQUIRED,
            ADMISSION_IN_PROGRESS,
            "COUNSELLING_SCHEDULED"
    );

    private LeadStatus() {}

    public static String normalize(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new IllegalArgumentException("Lead status is required.");
        }
        String normalized = raw.trim().toUpperCase().replace('-', '_').replace(' ', '_');
        if (!VALID_STATUSES.contains(normalized)) {
            throw new IllegalArgumentException("Unsupported lead status: " + raw);
        }
        return normalized;
    }
}
