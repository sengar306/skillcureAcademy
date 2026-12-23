package com.skillcure.student;

import com.skillcure.placements.JobOpportunity;
import com.skillcure.users.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "student_job_applications")
public class StudentJobApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_user_id", nullable = false)
    private User studentUser;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_opportunity_id", nullable = false)
    private JobOpportunity jobOpportunity;

    @Column(nullable = false, length = 40)
    private String status = "APPLIED";

    @Column(length = 500)
    private String notes;

    @Column(name = "applied_at", nullable = false, updatable = false)
    private Instant appliedAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public User getStudentUser() { return studentUser; }
    public void setStudentUser(User studentUser) { this.studentUser = studentUser; }
    public JobOpportunity getJobOpportunity() { return jobOpportunity; }
    public void setJobOpportunity(JobOpportunity jobOpportunity) { this.jobOpportunity = jobOpportunity; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public Instant getAppliedAt() { return appliedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}

