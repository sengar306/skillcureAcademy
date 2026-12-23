package com.skillcure.batches;

import com.skillcure.courses.Course;
import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "batches")
public class Batch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "trainer_id")
    private Trainer trainer;

    @Column(name = "batch_code", nullable = false, unique = true, length = 60)
    private String batchCode;

    @Column(name = "batch_name", nullable = false, length = 160)
    private String batchName;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "schedule_text", nullable = false, length = 200)
    private String scheduleText;

    @Column(nullable = false, length = 60)
    private String timezone = "Asia/Kolkata";

    @Column(name = "delivery_mode", nullable = false, length = 50)
    private String deliveryMode;

    @Column(name = "centre_name", nullable = false, length = 120)
    private String centreName;

    @Column(nullable = false)
    private Integer capacity = 30;

    @Column(name = "seats_remaining", nullable = false)
    private Integer seatsRemaining = 15;

    @Column(nullable = false, length = 40)
    private String status = "UPCOMING";

    @Column(name = "is_public", nullable = false)
    private Boolean isPublic = true;

    public Long getId() { return id; }
    public Course getCourse() { return course; }
    public Trainer getTrainer() { return trainer; }
    public String getBatchCode() { return batchCode; }
    public String getBatchName() { return batchName; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public String getScheduleText() { return scheduleText; }
    public String getTimezone() { return timezone; }
    public String getDeliveryMode() { return deliveryMode; }
    public String getCentreName() { return centreName; }
    public Integer getCapacity() { return capacity; }
    public Integer getSeatsRemaining() { return seatsRemaining; }
    public String getStatus() { return status; }
    public Boolean getIsPublic() { return isPublic; }
    public void setCourse(Course course) { this.course = course; }
    public void setTrainer(Trainer trainer) { this.trainer = trainer; }
    public void setBatchCode(String batchCode) { this.batchCode = batchCode; }
    public void setBatchName(String batchName) { this.batchName = batchName; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
    public void setScheduleText(String scheduleText) { this.scheduleText = scheduleText; }
    public void setTimezone(String timezone) { this.timezone = timezone; }
    public void setDeliveryMode(String deliveryMode) { this.deliveryMode = deliveryMode; }
    public void setCentreName(String centreName) { this.centreName = centreName; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }
    public void setSeatsRemaining(Integer seatsRemaining) { this.seatsRemaining = seatsRemaining; }
    public void setStatus(String status) { this.status = status; }
    public void setIsPublic(Boolean isPublic) { this.isPublic = isPublic; }
}

