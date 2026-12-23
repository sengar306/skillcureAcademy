package com.skillcure.placements;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "job_opportunities")
public class JobOpportunity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(name = "role_title", nullable = false, length = 180)
    private String roleTitle;

    @Column(nullable = false, length = 120)
    private String location;

    @Column(name = "ctc_range", length = 80)
    private String ctcRange;

    @Column(length = 300)
    private String eligibility;

    @Column(name = "drive_date")
    private LocalDate driveDate;

    @Column(name = "is_public", nullable = false)
    private Boolean isPublic = true;

    public Long getId() { return id; }
    public Company getCompany() { return company; }
    public String getRoleTitle() { return roleTitle; }
    public String getLocation() { return location; }
    public String getCtcRange() { return ctcRange; }
    public String getEligibility() { return eligibility; }
    public LocalDate getDriveDate() { return driveDate; }
    public Boolean getIsPublic() { return isPublic; }
    public void setCompany(Company company) { this.company = company; }
    public void setRoleTitle(String roleTitle) { this.roleTitle = roleTitle; }
    public void setLocation(String location) { this.location = location; }
    public void setCtcRange(String ctcRange) { this.ctcRange = ctcRange; }
    public void setEligibility(String eligibility) { this.eligibility = eligibility; }
    public void setDriveDate(LocalDate driveDate) { this.driveDate = driveDate; }
    public void setIsPublic(Boolean isPublic) { this.isPublic = isPublic; }
}

