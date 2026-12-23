-- Phase 3: Meta Lead Ads Integration, Staff CRM, Follow-ups, Assignment, Audit & Webhook Logs

-- 1. Extend users with staff availability and manager hierarchy
ALTER TABLE users ADD COLUMN available_for_assignment BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN manager_id BIGINT NULL;
ALTER TABLE users ADD CONSTRAINT fk_users_manager FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL;

CREATE INDEX idx_users_type_avail ON users(user_type, is_active, available_for_assignment);

-- 2. Add Meta Lead Ads & Manual lead sources
INSERT INTO lead_sources (code, name) VALUES
('META_FACEBOOK', 'Facebook Lead Ads'),
('META_INSTAGRAM', 'Instagram Lead Ads'),
('MANUAL', 'Manual CRM Entry');

-- 3. Extend leads table with Meta Lead Ads attribution & CRM tracking
ALTER TABLE leads ADD COLUMN meta_lead_id VARCHAR(120) NULL;
ALTER TABLE leads ADD COLUMN platform VARCHAR(40) NOT NULL DEFAULT 'WEBSITE';
ALTER TABLE leads ADD COLUMN page_id VARCHAR(100) NULL;
ALTER TABLE leads ADD COLUMN form_id VARCHAR(100) NULL;
ALTER TABLE leads ADD COLUMN campaign_id VARCHAR(100) NULL;
ALTER TABLE leads ADD COLUMN campaign_name VARCHAR(200) NULL;
ALTER TABLE leads ADD COLUMN ad_set_id VARCHAR(100) NULL;
ALTER TABLE leads ADD COLUMN ad_id VARCHAR(100) NULL;
ALTER TABLE leads ADD COLUMN course_interest_text VARCHAR(200) NULL;
ALTER TABLE leads ADD COLUMN meta_created_at TIMESTAMP NULL;
ALTER TABLE leads ADD COLUMN next_follow_up_at TIMESTAMP NULL;
ALTER TABLE leads ADD COLUMN last_contacted_at TIMESTAMP NULL;
ALTER TABLE leads ADD COLUMN manager_id BIGINT NULL;

ALTER TABLE leads ADD CONSTRAINT uk_leads_meta_lead_id UNIQUE (meta_lead_id);
ALTER TABLE leads ADD CONSTRAINT fk_leads_manager FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL;

CREATE INDEX idx_leads_platform_created ON leads(platform, created_at);
CREATE INDEX idx_leads_assigned_status ON leads(assigned_to_user_id, status);
CREATE INDEX idx_leads_campaign ON leads(campaign_id);
CREATE INDEX idx_leads_next_followup ON leads(next_follow_up_at);

-- 4. Lead Notes
CREATE TABLE lead_notes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    lead_id BIGINT NOT NULL,
    staff_id BIGINT NOT NULL,
    note TEXT NOT NULL,
    is_internal BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_lead_notes_lead FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
    CONSTRAINT fk_lead_notes_staff FOREIGN KEY (staff_id) REFERENCES users(id)
);

CREATE INDEX idx_lead_notes_lead_created ON lead_notes(lead_id, created_at);

-- 5. Follow-Ups
CREATE TABLE lead_follow_ups (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    lead_id BIGINT NOT NULL,
    staff_id BIGINT NOT NULL,
    scheduled_at TIMESTAMP NOT NULL,
    notes VARCHAR(1000) NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_followups_lead FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
    CONSTRAINT fk_followups_staff FOREIGN KEY (staff_id) REFERENCES users(id)
);

CREATE INDEX idx_followups_staff_status_sched ON lead_follow_ups(staff_id, status, scheduled_at);
CREATE INDEX idx_followups_lead_sched ON lead_follow_ups(lead_id, scheduled_at);

-- 6. Meta Webhook Event Logs
CREATE TABLE meta_webhook_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id VARCHAR(120) NULL,
    meta_lead_id VARCHAR(120) NULL,
    page_id VARCHAR(100) NULL,
    form_id VARCHAR(100) NULL,
    platform VARCHAR(40) NULL,
    processing_status VARCHAR(40) NOT NULL,
    http_status INT NULL,
    error_message VARCHAR(1000) NULL,
    raw_payload TEXT NULL,
    retry_count INT NOT NULL DEFAULT 0,
    received_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL
);

CREATE INDEX idx_webhook_logs_status_received ON meta_webhook_logs(processing_status, received_at);
CREATE INDEX idx_webhook_logs_meta_lead ON meta_webhook_logs(meta_lead_id);

-- 7. CRM Audit Logs
CREATE TABLE crm_audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    staff_id BIGINT NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(60) NOT NULL,
    entity_id BIGINT NOT NULL,
    details VARCHAR(1000) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_logs_staff FOREIGN KEY (staff_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_audit_entity ON crm_audit_logs(entity_type, entity_id, created_at);
CREATE INDEX idx_audit_staff ON crm_audit_logs(staff_id, created_at);

-- 8. Meta Integration & Assignment Settings (singleton row id=1; secrets remain in backend env vars)
CREATE TABLE meta_integration_settings (
    id BIGINT PRIMARY KEY,
    enabled BOOLEAN NOT NULL DEFAULT FALSE,
    page_id VARCHAR(100) NULL,
    page_name VARCHAR(200) NULL,
    form_ids VARCHAR(1000) NULL,
    webhook_subscribed BOOLEAN NOT NULL DEFAULT FALSE,
    round_robin_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    default_assignee_user_id BIGINT NULL,
    last_round_robin_user_id BIGINT NULL,
    last_webhook_at TIMESTAMP NULL,
    last_webhook_error VARCHAR(1000) NULL,
    last_lead_received_at TIMESTAMP NULL,
    updated_by_user_id BIGINT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_meta_default_assignee FOREIGN KEY (default_assignee_user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_meta_updated_by FOREIGN KEY (updated_by_user_id) REFERENCES users(id) ON DELETE SET NULL
);

INSERT INTO meta_integration_settings (id, enabled, webhook_subscribed, round_robin_enabled)
VALUES (1, TRUE, FALSE, TRUE);

-- 9. Staff Password Reset Tokens
CREATE TABLE staff_password_resets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_staff_reset_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_staff_reset_user ON staff_password_resets(user_id, created_at);
