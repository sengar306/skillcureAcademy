package com.skillcure.admin;

import com.skillcure.batches.Batch;
import com.skillcure.batches.BatchRepository;
import com.skillcure.batches.Trainer;
import com.skillcure.batches.TrainerRepository;
import com.skillcure.common.exception.ResourceNotFoundException;
import com.skillcure.courses.Course;
import com.skillcure.courses.CourseCategory;
import com.skillcure.courses.CourseCategoryRepository;
import com.skillcure.courses.CourseRepository;
import com.skillcure.leads.Lead;
import com.skillcure.leads.LeadRepository;
import com.skillcure.placements.Company;
import com.skillcure.placements.CompanyRepository;
import com.skillcure.placements.JobOpportunity;
import com.skillcure.placements.JobOpportunityRepository;
import com.skillcure.student.*;
import com.skillcure.users.Role;
import com.skillcure.users.User;
import com.skillcure.users.UserRepository;
import com.skillcure.users.UserType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final LeadRepository leadRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final StudentEnrollmentRepository enrollmentRepository;
    private final StudentJobApplicationRepository applicationRepository;
    private final CourseRepository courseRepository;
    private final CourseCategoryRepository categoryRepository;
    private final BatchRepository batchRepository;
    private final TrainerRepository trainerRepository;
    private final CompanyRepository companyRepository;
    private final JobOpportunityRepository jobRepository;

    public AdminService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            LeadRepository leadRepository,
            StudentProfileRepository studentProfileRepository,
            StudentEnrollmentRepository enrollmentRepository,
            StudentJobApplicationRepository applicationRepository,
            CourseRepository courseRepository,
            CourseCategoryRepository categoryRepository,
            BatchRepository batchRepository,
            TrainerRepository trainerRepository,
            CompanyRepository companyRepository,
            JobOpportunityRepository jobRepository
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.leadRepository = leadRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.applicationRepository = applicationRepository;
        this.courseRepository = courseRepository;
        this.categoryRepository = categoryRepository;
        this.batchRepository = batchRepository;
        this.trainerRepository = trainerRepository;
        this.companyRepository = companyRepository;
        this.jobRepository = jobRepository;
    }

    @Transactional(readOnly = true)
    public AdminDtos.DashboardSummaryDto getDashboardSummary(Role role) {
        List<String> allowedModules = allowedModulesForRole(role);

        long totalLeads = leadRepository.count();
        long newLeads = leadRepository.countByStatus("NEW");
        long totalStudents = userRepository.countByUserType(UserType.STUDENT);
        long onboardedStudents = userRepository.findAllByUserTypeOrderByCreatedAtDesc(UserType.STUDENT).stream()
                .filter(u -> Boolean.TRUE.equals(u.getOnboardingCompleted()))
                .count();
        long totalEnrollments = enrollmentRepository.count();
        long publishedCourses = courseRepository.findAll().stream()
                .filter(c -> Boolean.TRUE.equals(c.getPublished()))
                .count();
        long upcomingBatches = batchRepository.findAll().stream()
                .filter(b -> "UPCOMING".equalsIgnoreCase(b.getStatus()))
                .count();
        long activeJobDrives = jobRepository.count();
        long totalJobApplications = applicationRepository.count();
        long totalStaff = userRepository.countByUserType(UserType.STAFF);

        List<AdminDtos.LeadDto> recentLeads = allowedModules.contains("LEADS")
                ? leadRepository.findAllWithDetails().stream().limit(8).map(AdminService::toLeadDto).toList()
                : List.of();

        List<AdminDtos.AdminJobApplicationDto> recentApps = allowedModules.contains("PLACEMENTS")
                ? applicationRepository.findAllWithStudentAndJob().stream().limit(8).map(AdminService::toApplicationDto).toList()
                : List.of();

        return new AdminDtos.DashboardSummaryDto(
                role,
                allowedModules,
                totalLeads,
                newLeads,
                totalStudents,
                onboardedStudents,
                totalEnrollments,
                publishedCourses,
                upcomingBatches,
                activeJobDrives,
                totalJobApplications,
                totalStaff,
                recentLeads,
                recentApps
        );
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.StaffUserDto> listStaff() {
        return userRepository.findAllByUserTypeOrderByCreatedAtDesc(UserType.STAFF).stream()
                .map(AdminService::toStaffDto)
                .toList();
    }

    @Transactional
    public AdminDtos.StaffUserDto createStaff(AdminDtos.CreateStaffRequest req, Role actorRole) {
        if (!req.role().isStaffRole()) {
            throw new IllegalArgumentException("Staff user must have a staff role (not STUDENT).");
        }
        if (req.role() == Role.SUPER_ADMIN && actorRole != Role.SUPER_ADMIN) {
            throw new AccessDeniedException("Only Super Admin can create a Super Admin account.");
        }
        String normalizedEmail = req.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
            throw new IllegalArgumentException("A user with this email already exists.");
        }

        User manager = null;
        if (req.managerId() != null) {
            manager = userRepository.findById(req.managerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Manager not found."));
            if (manager.getUserType() != UserType.STAFF) {
                throw new IllegalArgumentException("Manager must be a staff user.");
            }
        }

        User user = new User();
        user.setUserType(UserType.STAFF);
        user.setRole(req.role());
        user.setFullName(req.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPhone(req.phone() != null && !req.phone().isBlank() ? req.phone().trim() : null);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setIsActive(true);
        user.setAvailableForAssignment(req.availableForAssignment() == null || req.availableForAssignment());
        user.setManager(manager);
        user.setOnboardingCompleted(true);

        return toStaffDto(userRepository.save(user));
    }

    @Transactional
    public AdminDtos.StaffUserDto updateStaff(Long id, AdminDtos.UpdateStaffRequest req, Long actorUserId, Role actorRole) {
        User staff = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff user not found."));
        if (staff.getUserType() != UserType.STAFF) {
            throw new IllegalArgumentException("User is not a staff member.");
        }
        if (staff.getRole() == Role.SUPER_ADMIN && actorRole != Role.SUPER_ADMIN) {
            throw new AccessDeniedException("Only Super Admin can modify a Super Admin account.");
        }
        if (req.role() != null) {
            if (!req.role().isStaffRole()) {
                throw new IllegalArgumentException("Cannot assign STUDENT role to staff user.");
            }
            if (req.role() == Role.SUPER_ADMIN && actorRole != Role.SUPER_ADMIN) {
                throw new AccessDeniedException("Only Super Admin can assign SUPER_ADMIN role.");
            }
            staff.setRole(req.role());
        }
        if (req.active() != null) {
            if (staff.getId().equals(actorUserId) && !req.active()) {
                throw new IllegalArgumentException("You cannot deactivate your own account.");
            }
            staff.setIsActive(req.active());
        }
        if (req.fullName() != null && !req.fullName().isBlank()) {
            staff.setFullName(req.fullName().trim());
        }
        if (req.availableForAssignment() != null) {
            staff.setAvailableForAssignment(req.availableForAssignment());
        }
        if (req.managerId() != null) {
            if (req.managerId() <= 0) {
                staff.setManager(null);
            } else {
                if (req.managerId().equals(id)) {
                    throw new IllegalArgumentException("A staff member cannot be their own manager.");
                }
                User manager = userRepository.findById(req.managerId())
                        .orElseThrow(() -> new ResourceNotFoundException("Manager not found."));
                staff.setManager(manager);
            }
        }
        return toStaffDto(userRepository.save(staff));
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.LeadDto> listLeads(String status, Long assignedToUserId) {
        return leadRepository.findAllWithDetails().stream()
                .filter(l -> status == null || status.isBlank() || l.getStatus().equalsIgnoreCase(status.trim()))
                .filter(l -> assignedToUserId == null || (l.getAssignedToUser() != null && l.getAssignedToUser().getId().equals(assignedToUserId)))
                .map(AdminService::toLeadDto)
                .toList();
    }

    @Transactional
    public AdminDtos.LeadDto updateLead(Long leadId, AdminDtos.UpdateLeadRequest req) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found."));
        if (req.status() != null && !req.status().isBlank()) {
            lead.setStatus(req.status().trim().toUpperCase(Locale.ROOT));
        }
        if (req.remarks() != null) {
            lead.setRemarks(req.remarks().trim());
        }
        if (req.assignedToUserId() != null) {
            User staff = userRepository.findById(req.assignedToUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee user not found."));
            if (staff.getUserType() != UserType.STAFF) {
                throw new IllegalArgumentException("Leads can only be assigned to staff users.");
            }
            lead.setAssignedToUser(staff);
        }
        leadRepository.save(lead);
        return leadRepository.findAllWithDetails().stream()
                .filter(l -> l.getId().equals(leadId))
                .findFirst()
                .map(AdminService::toLeadDto)
                .orElseGet(() -> toLeadDto(lead));
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.AdminStudentDto> listStudents() {
        List<User> students = userRepository.findAllByUserTypeOrderByCreatedAtDesc(UserType.STUDENT);
        Map<Long, StudentProfile> profileByUserId = new HashMap<>();
        for (StudentProfile sp : studentProfileRepository.findAllWithUserAndCourse()) {
            profileByUserId.put(sp.getUser().getId(), sp);
        }

        return students.stream().map(user -> {
            StudentProfile sp = profileByUserId.get(user.getId());
            List<StudentDtos.EnrollmentDto> enrollments = enrollmentRepository.findByStudentUserIdWithDetails(user.getId())
                    .stream()
                    .map(e -> new StudentDtos.EnrollmentDto(
                            e.getId(),
                            e.getCourse().getId(),
                            e.getCourse().getTitle(),
                            e.getCourse().getSlug(),
                            e.getCourse().getCategory().getName(),
                            e.getCourse().getDeliveryMode(),
                            e.getCourse().getDuration(),
                            e.getBatch() != null ? e.getBatch().getId() : null,
                            e.getBatch() != null ? e.getBatch().getBatchCode() : null,
                            e.getBatch() != null ? e.getBatch().getBatchName() : null,
                            e.getBatch() != null ? e.getBatch().getScheduleText() : null,
                            e.getBatch() != null && e.getBatch().getTrainer() != null ? e.getBatch().getTrainer().getFullName() : null,
                            e.getEnrollmentStatus(),
                            e.getProgressPercent(),
                            e.getAttendancePercent(),
                            e.getEnrolledAt()
                    ))
                    .toList();

            return new AdminDtos.AdminStudentDto(
                    user.getId(),
                    user.getPhone(),
                    Boolean.TRUE.equals(user.getIsActive()),
                    Boolean.TRUE.equals(user.getOnboardingCompleted()),
                    sp != null ? sp.getFullName() : user.getFullName(),
                    sp != null ? sp.getEmail() : user.getEmail(),
                    sp != null ? sp.getCity() : null,
                    sp != null ? sp.getCollegeName() : null,
                    sp != null ? sp.getDegree() : null,
                    sp != null ? sp.getGraduationYear() : null,
                    sp != null ? sp.getCurrentStatus() : null,
                    sp != null ? sp.getExperienceYears() : null,
                    sp != null ? sp.getCurrentCompany() : null,
                    sp != null && sp.getInterestedCourse() != null ? sp.getInterestedCourse().getTitle() : null,
                    sp != null ? sp.getCareerTrack() : null,
                    sp != null ? sp.getResumeUrl() : null,
                    sp != null ? sp.getResumeFileName() : null,
                    enrollments,
                    user.getCreatedAt()
            );
        }).toList();
    }

    @Transactional
    public StudentDtos.EnrollmentDto upsertStudentEnrollment(Long studentId, AdminDtos.UpsertEnrollmentRequest req) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student user not found."));
        if (student.getUserType() != UserType.STUDENT) {
            throw new IllegalArgumentException("Target user is not a student.");
        }
        Course course = courseRepository.findById(req.courseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found."));
        Batch batch = null;
        if (req.batchId() != null) {
            batch = batchRepository.findById(req.batchId())
                    .orElseThrow(() -> new ResourceNotFoundException("Batch not found."));
        }

        StudentEnrollment enrollment = enrollmentRepository.findByStudentUserIdAndCourseId(studentId, req.courseId())
                .orElseGet(() -> {
                    StudentEnrollment created = new StudentEnrollment();
                    created.setStudentUser(student);
                    created.setCourse(course);
                    return created;
                });

        if (batch != null) {
            enrollment.setBatch(batch);
        }
        if (req.enrollmentStatus() != null && !req.enrollmentStatus().isBlank()) {
            enrollment.setEnrollmentStatus(req.enrollmentStatus().trim().toUpperCase(Locale.ROOT));
        }
        if (req.progressPercent() != null) {
            enrollment.setProgressPercent(req.progressPercent());
        }
        if (req.attendancePercent() != null) {
            enrollment.setAttendancePercent(req.attendancePercent());
        }
        StudentEnrollment saved = enrollmentRepository.save(enrollment);

        return enrollmentRepository.findByStudentUserIdWithDetails(studentId).stream()
                .filter(e -> e.getId().equals(saved.getId()))
                .findFirst()
                .map(e -> new StudentDtos.EnrollmentDto(
                        e.getId(),
                        e.getCourse().getId(),
                        e.getCourse().getTitle(),
                        e.getCourse().getSlug(),
                        e.getCourse().getCategory().getName(),
                        e.getCourse().getDeliveryMode(),
                        e.getCourse().getDuration(),
                        e.getBatch() != null ? e.getBatch().getId() : null,
                        e.getBatch() != null ? e.getBatch().getBatchCode() : null,
                        e.getBatch() != null ? e.getBatch().getBatchName() : null,
                        e.getBatch() != null ? e.getBatch().getScheduleText() : null,
                        e.getBatch() != null && e.getBatch().getTrainer() != null ? e.getBatch().getTrainer().getFullName() : null,
                        e.getEnrollmentStatus(),
                        e.getProgressPercent(),
                        e.getAttendancePercent(),
                        e.getEnrolledAt()
                ))
                .orElseThrow();
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.AdminCourseDto> listAllCourses() {
        return courseRepository.findAll().stream()
                .map(c -> new AdminDtos.AdminCourseDto(
                        c.getId(),
                        c.getCategory().getId(),
                        c.getCategory().getName(),
                        c.getTitle(),
                        c.getSlug(),
                        c.getShortDescription(),
                        c.getDuration(),
                        c.getDeliveryMode(),
                        c.getLevel(),
                        c.getPublishedFee(),
                        Boolean.TRUE.equals(c.getPopular()),
                        Boolean.TRUE.equals(c.getPublished())
                ))
                .toList();
    }

    @Transactional
    public AdminDtos.AdminCourseDto createCourse(AdminDtos.CreateCourseRequest req) {
        CourseCategory category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Course category not found."));
        Trainer trainer = null;
        if (req.trainerId() != null) {
            trainer = trainerRepository.findById(req.trainerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Trainer not found."));
        }

        Course course = new Course();
        course.setCategory(category);
        course.setTrainer(trainer);
        course.setTitle(req.title().trim());
        course.setSlug(req.slug().trim().toLowerCase(Locale.ROOT));
        course.setShortDescription(req.shortDescription().trim());
        course.setOverview(req.overview().trim());
        course.setDuration(req.duration().trim());
        course.setDeliveryMode(req.deliveryMode().trim());
        course.setLevel(req.level().trim());
        course.setPublishedFee(req.publishedFee());
        course.setPopular(Boolean.TRUE.equals(req.popular()));
        course.setPublished(req.published() == null || req.published());

        Course saved = courseRepository.save(course);
        return new AdminDtos.AdminCourseDto(
                saved.getId(),
                saved.getCategory().getId(),
                saved.getCategory().getName(),
                saved.getTitle(),
                saved.getSlug(),
                saved.getShortDescription(),
                saved.getDuration(),
                saved.getDeliveryMode(),
                saved.getLevel(),
                saved.getPublishedFee(),
                Boolean.TRUE.equals(saved.getPopular()),
                Boolean.TRUE.equals(saved.getPublished())
        );
    }

    @Transactional
    public AdminDtos.AdminCourseDto updateCourse(Long id, AdminDtos.UpdateCourseRequest req) {
        Course c = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found."));
        if (req.title() != null && !req.title().isBlank()) c.setTitle(req.title().trim());
        if (req.shortDescription() != null && !req.shortDescription().isBlank()) c.setShortDescription(req.shortDescription().trim());
        if (req.duration() != null && !req.duration().isBlank()) c.setDuration(req.duration().trim());
        if (req.deliveryMode() != null && !req.deliveryMode().isBlank()) c.setDeliveryMode(req.deliveryMode().trim());
        if (req.level() != null && !req.level().isBlank()) c.setLevel(req.level().trim());
        if (req.publishedFee() != null) c.setPublishedFee(req.publishedFee());
        if (req.popular() != null) c.setPopular(req.popular());
        if (req.published() != null) c.setPublished(req.published());

        Course saved = courseRepository.save(c);
        return new AdminDtos.AdminCourseDto(
                saved.getId(),
                saved.getCategory().getId(),
                saved.getCategory().getName(),
                saved.getTitle(),
                saved.getSlug(),
                saved.getShortDescription(),
                saved.getDuration(),
                saved.getDeliveryMode(),
                saved.getLevel(),
                saved.getPublishedFee(),
                Boolean.TRUE.equals(saved.getPopular()),
                Boolean.TRUE.equals(saved.getPublished())
        );
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.AdminBatchDto> listAllBatches() {
        return batchRepository.findAll().stream()
                .map(AdminService::toAdminBatchDto)
                .toList();
    }

    @Transactional
    public AdminDtos.AdminBatchDto createBatch(AdminDtos.CreateBatchRequest req) {
        Course course = courseRepository.findById(req.courseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found."));
        Trainer trainer = null;
        if (req.trainerId() != null) {
            trainer = trainerRepository.findById(req.trainerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Trainer not found."));
        }
        int capacity = req.capacity() == null ? 30 : req.capacity();

        Batch batch = new Batch();
        batch.setCourse(course);
        batch.setTrainer(trainer);
        batch.setBatchCode(req.batchCode().trim().toUpperCase(Locale.ROOT));
        batch.setBatchName(req.batchName().trim());
        batch.setStartDate(req.startDate());
        batch.setEndDate(req.endDate());
        batch.setScheduleText(req.scheduleText().trim());
        batch.setDeliveryMode(req.deliveryMode().trim());
        batch.setCentreName(req.centreName().trim());
        batch.setCapacity(capacity);
        batch.setSeatsRemaining(capacity);
        batch.setStatus(req.status() == null || req.status().isBlank() ? "UPCOMING" : req.status().trim().toUpperCase(Locale.ROOT));
        batch.setIsPublic(req.isPublic() == null || req.isPublic());

        return toAdminBatchDto(batchRepository.save(batch));
    }

    @Transactional
    public AdminDtos.AdminBatchDto updateBatch(Long id, AdminDtos.UpdateBatchRequest req) {
        Batch batch = batchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Batch not found."));
        if (req.batchName() != null && !req.batchName().isBlank()) batch.setBatchName(req.batchName().trim());
        if (req.startDate() != null) batch.setStartDate(req.startDate());
        if (req.scheduleText() != null && !req.scheduleText().isBlank()) batch.setScheduleText(req.scheduleText().trim());
        if (req.seatsRemaining() != null) batch.setSeatsRemaining(req.seatsRemaining());
        if (req.status() != null && !req.status().isBlank()) batch.setStatus(req.status().trim().toUpperCase(Locale.ROOT));
        if (req.isPublic() != null) batch.setIsPublic(req.isPublic());
        return toAdminBatchDto(batchRepository.save(batch));
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.AdminJobDto> listAllJobs() {
        return jobRepository.findAll().stream()
                .map(AdminService::toAdminJobDto)
                .toList();
    }

    @Transactional
    public AdminDtos.AdminJobDto createJob(AdminDtos.CreateJobRequest req) {
        Company company = companyRepository.findById(req.companyId())
                .orElseThrow(() -> new ResourceNotFoundException("Company not found."));
        JobOpportunity job = new JobOpportunity();
        job.setCompany(company);
        job.setRoleTitle(req.roleTitle().trim());
        job.setLocation(req.location().trim());
        job.setCtcRange(req.ctcRange());
        job.setEligibility(req.eligibility());
        job.setDriveDate(req.driveDate());
        job.setIsPublic(req.isPublic() == null || req.isPublic());
        return toAdminJobDto(jobRepository.save(job));
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.AdminJobApplicationDto> listJobApplications() {
        return applicationRepository.findAllWithStudentAndJob().stream()
                .map(AdminService::toApplicationDto)
                .toList();
    }

    @Transactional
    public AdminDtos.AdminJobApplicationDto updateApplication(Long id, AdminDtos.UpdateApplicationRequest req) {
        StudentJobApplication app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job application not found."));
        app.setStatus(req.status().trim().toUpperCase(Locale.ROOT));
        if (req.notes() != null) {
            app.setNotes(req.notes().trim());
        }
        applicationRepository.save(app);
        return applicationRepository.findAllWithStudentAndJob().stream()
                .filter(a -> a.getId().equals(id))
                .findFirst()
                .map(AdminService::toApplicationDto)
                .orElseGet(() -> toApplicationDto(app));
    }

    public static List<String> allowedModulesForRole(Role role) {
        return switch (role) {
            case SUPER_ADMIN -> List.of("OVERVIEW", "LEADS", "MY_LEADS", "FOLLOW_UPS", "CAMPAIGNS", "REPORTS", "META_SETTINGS", "STAFF", "STUDENTS", "COURSES", "BATCHES", "PLACEMENTS");
            case ADMIN -> List.of("OVERVIEW", "LEADS", "MY_LEADS", "FOLLOW_UPS", "CAMPAIGNS", "REPORTS", "META_SETTINGS", "STAFF", "STUDENTS", "COURSES", "BATCHES", "PLACEMENTS");
            case MANAGER -> List.of("OVERVIEW", "LEADS", "MY_LEADS", "FOLLOW_UPS", "CAMPAIGNS", "REPORTS", "STUDENTS", "COURSES_VIEW", "BATCHES_VIEW");
            case COUNSELLOR -> List.of("OVERVIEW", "MY_LEADS", "FOLLOW_UPS", "STUDENTS", "COURSES_VIEW", "BATCHES_VIEW");
            case TRAINER -> List.of("OVERVIEW", "STUDENTS", "COURSES", "BATCHES");
            case PLACEMENT_MANAGER -> List.of("OVERVIEW", "STUDENTS", "PLACEMENTS");
            case STUDENT -> List.of();
        };
    }

    private static AdminDtos.StaffUserDto toStaffDto(User u) {
        return new AdminDtos.StaffUserDto(
                u.getId(),
                u.getFullName(),
                u.getEmail(),
                u.getPhone(),
                u.getRole(),
                Boolean.TRUE.equals(u.getIsActive()),
                Boolean.TRUE.equals(u.getAvailableForAssignment()),
                u.getManager() != null ? u.getManager().getId() : null,
                u.getManager() != null ? u.getManager().getFullName() : null,
                u.getLastLoginAt(),
                u.getCreatedAt()
        );
    }

    private static AdminDtos.LeadDto toLeadDto(Lead l) {
        return new AdminDtos.LeadDto(
                l.getId(),
                l.getFullName(),
                l.getPhone(),
                l.getEmail(),
                l.getCourse() != null ? l.getCourse().getId() : null,
                l.getCourse() != null ? l.getCourse().getTitle() : null,
                l.getSource() != null ? l.getSource().getName() : null,
                l.getStatus(),
                l.getRemarks(),
                l.getAssignedToUser() != null ? l.getAssignedToUser().getId() : null,
                l.getAssignedToUser() != null ? l.getAssignedToUser().getFullName() : null,
                l.getCreatedAt(),
                l.getUpdatedAt()
        );
    }

    private static AdminDtos.AdminBatchDto toAdminBatchDto(Batch b) {
        return new AdminDtos.AdminBatchDto(
                b.getId(),
                b.getCourse().getId(),
                b.getCourse().getTitle(),
                b.getTrainer() != null ? b.getTrainer().getId() : null,
                b.getTrainer() != null ? b.getTrainer().getFullName() : null,
                b.getBatchCode(),
                b.getBatchName(),
                b.getStartDate(),
                b.getEndDate(),
                b.getScheduleText(),
                b.getDeliveryMode(),
                b.getCentreName(),
                b.getCapacity(),
                b.getSeatsRemaining(),
                b.getStatus(),
                Boolean.TRUE.equals(b.getIsPublic())
        );
    }

    private static AdminDtos.AdminJobDto toAdminJobDto(JobOpportunity j) {
        return new AdminDtos.AdminJobDto(
                j.getId(),
                j.getCompany().getId(),
                j.getCompany().getName(),
                j.getRoleTitle(),
                j.getLocation(),
                j.getCtcRange(),
                j.getEligibility(),
                j.getDriveDate(),
                Boolean.TRUE.equals(j.getIsPublic())
        );
    }

    private static AdminDtos.AdminJobApplicationDto toApplicationDto(StudentJobApplication a) {
        return new AdminDtos.AdminJobApplicationDto(
                a.getId(),
                a.getStudentUser().getId(),
                a.getStudentUser().getFullName(),
                a.getStudentUser().getPhone(),
                a.getStudentUser().getEmail(),
                a.getJobOpportunity().getId(),
                a.getJobOpportunity().getCompany().getName(),
                a.getJobOpportunity().getRoleTitle(),
                a.getStatus(),
                a.getNotes(),
                a.getAppliedAt()
        );
    }
}

