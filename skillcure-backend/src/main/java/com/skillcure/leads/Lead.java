package com.skillcure.leads;

import com.skillcure.courses.Course;
import com.skillcure.users.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "leads")
public class Lead {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(nullable = false, length = 30)
    private String phone;

    @Column(length = 180)
    private String email;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id")
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_id", nullable = false)
    private LeadSource source;

    @Column(nullable = false, length = 50)
    private String status = "NEW";

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "consent_status", nullable = false)
    private Boolean consentStatus = true;

    @Column(name = "utm_source", length = 120)
    private String utmSource;

    @Column(name = "utm_medium", length = 120)
    private String utmMedium;

    @Column(name = "utm_campaign", length = 120)
    private String utmCampaign;

    @Column(name = "page_url", length = 500)
    private String pageUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to_user_id")
    private User assignedToUser;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manager_id")
    private User manager;

    @Column(name = "meta_lead_id", unique = true, length = 120)
    private String metaLeadId;

    @Column(nullable = false, length = 40)
    private String platform = "WEBSITE";

    @Column(name = "page_id", length = 100)
    private String pageId;

    @Column(name = "form_id", length = 100)
    private String formId;

    @Column(name = "campaign_id", length = 100)
    private String campaignId;

    @Column(name = "campaign_name", length = 200)
    private String campaignName;

    @Column(name = "ad_set_id", length = 100)
    private String adSetId;

    @Column(name = "ad_id", length = 100)
    private String adId;

    @Column(name = "course_interest_text", length = 200)
    private String courseInterestText;

    @Column(name = "meta_created_at")
    private Instant metaCreatedAt;

    @Column(name = "next_follow_up_at")
    private Instant nextFollowUpAt;

    @Column(name = "last_contacted_at")
    private Instant lastContactedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }
    public LeadSource getSource() { return source; }
    public void setSource(LeadSource source) { this.source = source; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public Boolean getConsentStatus() { return consentStatus; }
    public void setConsentStatus(Boolean consentStatus) { this.consentStatus = consentStatus; }
    public String getUtmSource() { return utmSource; }
    public void setUtmSource(String utmSource) { this.utmSource = utmSource; }
    public String getUtmMedium() { return utmMedium; }
    public void setUtmMedium(String utmMedium) { this.utmMedium = utmMedium; }
    public String getUtmCampaign() { return utmCampaign; }
    public void setUtmCampaign(String utmCampaign) { this.utmCampaign = utmCampaign; }
    public String getPageUrl() { return pageUrl; }
    public void setPageUrl(String pageUrl) { this.pageUrl = pageUrl; }
    public User getAssignedToUser() { return assignedToUser; }
    public void setAssignedToUser(User assignedToUser) { this.assignedToUser = assignedToUser; }
    public User getManager() { return manager; }
    public void setManager(User manager) { this.manager = manager; }
    public String getMetaLeadId() { return metaLeadId; }
    public void setMetaLeadId(String metaLeadId) { this.metaLeadId = metaLeadId; }
    public String getPlatform() { return platform; }
    public void setPlatform(String platform) { this.platform = platform; }
    public String getPageId() { return pageId; }
    public void setPageId(String pageId) { this.pageId = pageId; }
    public String getFormId() { return formId; }
    public void setFormId(String formId) { this.formId = formId; }
    public String getCampaignId() { return campaignId; }
    public void setCampaignId(String campaignId) { this.campaignId = campaignId; }
    public String getCampaignName() { return campaignName; }
    public void setCampaignName(String campaignName) { this.campaignName = campaignName; }
    public String getAdSetId() { return adSetId; }
    public void setAdSetId(String adSetId) { this.adSetId = adSetId; }
    public String getAdId() { return adId; }
    public void setAdId(String adId) { this.adId = adId; }
    public String getCourseInterestText() { return courseInterestText; }
    public void setCourseInterestText(String courseInterestText) { this.courseInterestText = courseInterestText; }
    public Instant getMetaCreatedAt() { return metaCreatedAt; }
    public void setMetaCreatedAt(Instant metaCreatedAt) { this.metaCreatedAt = metaCreatedAt; }
    public Instant getNextFollowUpAt() { return nextFollowUpAt; }
    public void setNextFollowUpAt(Instant nextFollowUpAt) { this.nextFollowUpAt = nextFollowUpAt; }
    public Instant getLastContactedAt() { return lastContactedAt; }
    public void setLastContactedAt(Instant lastContactedAt) { this.lastContactedAt = lastContactedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}

