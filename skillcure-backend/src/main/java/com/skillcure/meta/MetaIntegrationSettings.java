package com.skillcure.meta;

import com.skillcure.users.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "meta_integration_settings")
public class MetaIntegrationSettings {

    @Id
    private Long id = 1L;

    @Column(nullable = false)
    private Boolean enabled = true;

    @Column(name = "page_id", length = 100)
    private String pageId;

    @Column(name = "page_name", length = 200)
    private String pageName;

    @Column(name = "form_ids", length = 1000)
    private String formIds;

    @Column(name = "webhook_subscribed", nullable = false)
    private Boolean webhookSubscribed = false;

    @Column(name = "round_robin_enabled", nullable = false)
    private Boolean roundRobinEnabled = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "default_assignee_user_id")
    private User defaultAssigneeUser;

    @Column(name = "last_round_robin_user_id")
    private Long lastRoundRobinUserId;

    @Column(name = "last_webhook_at")
    private Instant lastWebhookAt;

    @Column(name = "last_webhook_error", length = 1000)
    private String lastWebhookError;

    @Column(name = "last_lead_received_at")
    private Instant lastLeadReceivedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "updated_by_user_id")
    private User updatedByUser;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
    public String getPageId() { return pageId; }
    public void setPageId(String pageId) { this.pageId = pageId; }
    public String getPageName() { return pageName; }
    public void setPageName(String pageName) { this.pageName = pageName; }
    public String getFormIds() { return formIds; }
    public void setFormIds(String formIds) { this.formIds = formIds; }
    public Boolean getWebhookSubscribed() { return webhookSubscribed; }
    public void setWebhookSubscribed(Boolean webhookSubscribed) { this.webhookSubscribed = webhookSubscribed; }
    public Boolean getRoundRobinEnabled() { return roundRobinEnabled; }
    public void setRoundRobinEnabled(Boolean roundRobinEnabled) { this.roundRobinEnabled = roundRobinEnabled; }
    public User getDefaultAssigneeUser() { return defaultAssigneeUser; }
    public void setDefaultAssigneeUser(User defaultAssigneeUser) { this.defaultAssigneeUser = defaultAssigneeUser; }
    public Long getLastRoundRobinUserId() { return lastRoundRobinUserId; }
    public void setLastRoundRobinUserId(Long lastRoundRobinUserId) { this.lastRoundRobinUserId = lastRoundRobinUserId; }
    public Instant getLastWebhookAt() { return lastWebhookAt; }
    public void setLastWebhookAt(Instant lastWebhookAt) { this.lastWebhookAt = lastWebhookAt; }
    public String getLastWebhookError() { return lastWebhookError; }
    public void setLastWebhookError(String lastWebhookError) { this.lastWebhookError = lastWebhookError; }
    public Instant getLastLeadReceivedAt() { return lastLeadReceivedAt; }
    public void setLastLeadReceivedAt(Instant lastLeadReceivedAt) { this.lastLeadReceivedAt = lastLeadReceivedAt; }
    public User getUpdatedByUser() { return updatedByUser; }
    public void setUpdatedByUser(User updatedByUser) { this.updatedByUser = updatedByUser; }
    public Instant getUpdatedAt() { return updatedAt; }
}
