package com.skillcure.placements;

import jakarta.persistence.*;

@Entity
@Table(name = "companies")
public class Company {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(length = 120)
    private String industry;

    @Column(name = "website_url", length = 300)
    private String websiteUrl;

    @Column(name = "logo_text", length = 40)
    private String logoText;

    @Column(name = "is_approved_for_public", nullable = false)
    private Boolean approvedForPublic = true;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getIndustry() { return industry; }
    public String getWebsiteUrl() { return websiteUrl; }
    public String getLogoText() { return logoText; }
    public Boolean getApprovedForPublic() { return approvedForPublic; }
    public Integer getDisplayOrder() { return displayOrder; }
}

