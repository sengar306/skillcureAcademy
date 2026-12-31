package com.skillcure.student;

import com.skillcure.batches.BatchDtos;
import com.skillcure.batches.BatchRepository;
import com.skillcure.common.exception.ResourceNotFoundException;
import com.skillcure.courses.Course;
import com.skillcure.courses.CourseDtos;
import com.skillcure.courses.CourseRepository;
import com.skillcure.crm.LeadAssignmentService;
import com.skillcure.leads.Lead;
import com.skillcure.leads.LeadRepository;
import com.skillcure.leads.LeadSource;
import com.skillcure.leads.LeadSourceRepository;
import com.skillcure.placements.JobOpportunity;
import com.skillcure.placements.JobOpportunityRepository;
import com.skillcure.users.User;
import com.skillcure.users.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.*;

@Service
public class StudentService {

    private static final Set<String> ALLOWED_RESUME_EXTENSIONS = Set.of("pdf", "doc", "docx");

    private final UserRepository userRepository;
    private final StudentProfileRepository profileRepository;
    private final StudentEnrollmentRepository enrollmentRepository;
    private final StudentJobApplicationRepository jobApplicationRepository;
    private final CourseRepository courseRepository;
    private final BatchRepository batchRepository;
    private final JobOpportunityRepository jobRepository;
    private final LeadRepository leadRepository;
    private final LeadSourceRepository leadSourceRepository;
    private final LeadAssignmentService assignmentService;
    private final Path resumeUploadDir;

    public StudentService(
            UserRepository userRepository,
            StudentProfileRepository profileRepository,
            StudentEnrollmentRepository enrollmentRepository,
            StudentJobApplicationRepository jobApplicationRepository,
            CourseRepository courseRepository,
            BatchRepository batchRepository,
            JobOpportunityRepository jobRepository,
            LeadRepository leadRepository,
            LeadSourceRepository leadSourceRepository,
            LeadAssignmentService assignmentService,
            @Value("${app.storage.resume-upload-dir:uploads/resumes}") String resumeUploadDir
    ) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.jobApplicationRepository = jobApplicationRepository;
        this.courseRepository = courseRepository;
        this.batchRepository = batchRepository;
        this.jobRepository = jobRepository;
        this.leadRepository = leadRepository;
        this.leadSourceRepository = leadSourceRepository;
        this.assignmentService = assignmentService;
        this.resumeUploadDir = Path.of(resumeUploadDir);
    }

    @Transactional(readOnly = true)
    public StudentDtos.StudentProfileDto getProfile(Long userId) {
        User user = getStudentUser(userId);
        StudentProfile profile = profileRepository.findByUserIdWithCourse(userId).orElse(null);
        return toProfileDto(user, profile);
    }

    @Transactional
    public StudentDtos.StudentProfileDto completeOnboarding(Long userId, StudentDtos.OnboardingRequest request) {
        User user = getStudentUser(userId);
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);

        userRepository.findByEmailIgnoreCase(normalizedEmail).ifPresent(other -> {
            if (!other.getId().equals(userId)) {
                throw new IllegalArgumentException("This email is already associated with another account.");
            }
        });

        Course interestedCourse = null;
        if (request.interestedCourseId() != null) {
            interestedCourse = courseRepository.findById(request.interestedCourseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Selected course not found."));
        }

        StudentProfile profile = profileRepository.findByUserIdWithCourse(userId).orElseGet(() -> {
            StudentProfile sp = new StudentProfile();
            sp.setUser(user);
            return sp;
        });

        profile.setFullName(request.fullName().trim());
        profile.setEmail(normalizedEmail);
        profile.setCity(request.city().trim());
        profile.setWhatsappConsent(request.whatsappConsent());
        profile.setCollegeName(trimOrNull(request.collegeName()));
        profile.setDegree(trimOrNull(request.degree()));
        profile.setGraduationYear(request.graduationYear());
        profile.setCurrentStatus(request.currentStatus());
        profile.setExperienceYears(request.experienceYears() == null ? 0 : request.experienceYears());
        profile.setCurrentCompany(trimOrNull(request.currentCompany()));
        profile.setInterestedCourse(interestedCourse);
        profile.setCareerTrack(trimOrNull(request.careerTrack()));
        if (request.resumeUrl() != null && !request.resumeUrl().isBlank()) {
            profile.setResumeUrl(request.resumeUrl().trim());
        }
        if (request.resumeFileName() != null && !request.resumeFileName().isBlank()) {
            profile.setResumeFileName(request.resumeFileName().trim());
        }

        user.setFullName(profile.getFullName());
        user.setEmail(normalizedEmail);
        user.setOnboardingCompleted(true);

        userRepository.save(user);
        StudentProfile saved = profileRepository.save(profile);
        return toProfileDto(user, saved);
    }

    @Transactional
    public StudentDtos.ResumeUploadResponse uploadResume(Long userId, MultipartFile file) {
        getStudentUser(userId);
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please choose a resume file to upload.");
        }
        if (file.getSize() > 5L * 1024 * 1024) {
            throw new IllegalArgumentException("Resume file size must be 5 MB or smaller.");
        }

        String originalName = file.getOriginalFilename() == null ? "resume.pdf" : Path.of(file.getOriginalFilename()).getFileName().toString();
        String ext = "";
        int dotIdx = originalName.lastIndexOf('.');
        if (dotIdx > -1 && dotIdx < originalName.length() - 1) {
            ext = originalName.substring(dotIdx + 1).toLowerCase(Locale.ROOT);
        }
        if (!ALLOWED_RESUME_EXTENSIONS.contains(ext)) {
            throw new IllegalArgumentException("Only PDF, DOC, and DOCX files are supported.");
        }

        String storedFileName = "student-" + userId + "-" + UUID.randomUUID() + "." + ext;
        try {
            Files.createDirectories(resumeUploadDir);
            Path target = resumeUploadDir.resolve(storedFileName).normalize();
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to store resume file.", e);
        }

        String resumeUrl = "/uploads/resumes/" + storedFileName;
        profileRepository.findByUserIdWithCourse(userId).ifPresent(profile -> {
            profile.setResumeUrl(resumeUrl);
            profile.setResumeFileName(originalName);
            profileRepository.save(profile);
        });

        return new StudentDtos.ResumeUploadResponse(resumeUrl, originalName);
    }

    @Transactional
    public StudentDtos.CourseInterestResponse saveCourseInterest(Long userId, StudentDtos.CourseInterestRequest request) {
        User user = getStudentUser(userId);
        Course course = null;
        if (request.courseSlug() != null && !request.courseSlug().isBlank()) {
            course = courseRepository.findPublishedBySlug(request.courseSlug().trim()).orElse(null);
        }
        if (course == null && request.courseId() != null) {
            course = courseRepository.findById(request.courseId()).orElse(null);
        }

        String resolvedTitle = course != null
                ? course.getTitle()
                : (request.courseTitle() != null && !request.courseTitle().isBlank() ? request.courseTitle().trim() : "Career Program");

        StudentProfile profile = profileRepository.findByUserIdWithCourse(userId).orElseGet(() -> {
            StudentProfile sp = new StudentProfile();
            sp.setUser(user);
            sp.setFullName(user.getFullName() != null && !user.getFullName().isBlank() ? user.getFullName() : "SkillCure Learner");
            sp.setEmail(user.getEmail() != null && !user.getEmail().isBlank() ? user.getEmail() : "student@skillcureacademy.com");
            sp.setCity("Noida / Online");
            sp.setCurrentStatus(StudentStatus.FRESHER);
            return sp;
        });

        if (course != null) {
            profile.setInterestedCourse(course);
        }
        profile.setCareerTrack(resolvedTitle);
        StudentProfile savedProfile = profileRepository.save(profile);

        LeadSource source = leadSourceRepository.findByCode("COURSE_DETAIL")
                .orElseGet(() -> leadSourceRepository.findByCode("WEBSITE_GENERAL").orElse(null));

        Long leadId = null;
        if (source != null) {
            String rawPhone = (user.getPhone() != null && !user.getPhone().isBlank())
                    ? user.getPhone()
                    : (savedProfile.getEmail() != null ? savedProfile.getEmail() : "portal-user");
            String safePhone = rawPhone.length() > 30 ? rawPhone.substring(0, 30) : rawPhone;

            Lead lead = new Lead();
            lead.setFullName(savedProfile.getFullName() != null ? savedProfile.getFullName() : "SkillCure Student");
            lead.setPhone(safePhone);
            lead.setEmail(savedProfile.getEmail());
            lead.setCourse(course);
            lead.setCourseInterestText(resolvedTitle);
            lead.setSource(source);
            lead.setStatus("NEW");
            String modeSuffix = request.preferredMode() != null && !request.preferredMode().isBlank()
                    ? " · Preferred Mode: " + request.preferredMode().trim() : "";
            String noteSuffix = request.note() != null && !request.note().isBlank()
                    ? " · Note: " + request.note().trim() : "";
            lead.setRemarks("Student Portal Course Interest: " + resolvedTitle + modeSuffix + noteSuffix);
            lead.setConsentStatus(Boolean.TRUE.equals(savedProfile.getWhatsappConsent()));
            lead.setPlatform("STUDENT_PORTAL");
            assignmentService.autoAssignNewLead(lead);
            leadId = leadRepository.save(lead).getId();
        }

        StudentDtos.StudentProfileDto dto = toProfileDto(user, savedProfile);
        return new StudentDtos.CourseInterestResponse(
                dto,
                leadId,
                "Saved your interest in \"" + resolvedTitle + "\"! Our Noida counsellor will share batch timings & fee/EMI details."
        );
    }

    @Transactional(readOnly = true)
    public StudentDtos.StudentDashboardDto getDashboard(Long userId) {
        User user = getStudentUser(userId);
        StudentProfile profile = profileRepository.findByUserIdWithCourse(userId).orElse(null);

        List<StudentEnrollment> enrollments = enrollmentRepository.findByStudentUserIdWithDetails(userId);
        List<StudentDtos.EnrollmentDto> enrollmentDtos = enrollments.stream()
                .map(StudentService::toEnrollmentDto)
                .toList();

        Set<Long> enrolledCourseIds = new HashSet<>();
        int progressSum = 0;
        int attendanceSum = 0;
        for (StudentEnrollment e : enrollments) {
            enrolledCourseIds.add(e.getCourse().getId());
            progressSum += e.getProgressPercent();
            attendanceSum += e.getAttendancePercent();
        }

        List<CourseDtos.CourseSummaryDto> recommendedCourses = courseRepository
                .searchPublishedCourses(null, null, null, null, false)
                .stream()
                .filter(c -> !enrolledCourseIds.contains(c.getId()))
                .map(CourseDtos.CourseSummaryDto::from)
                .toList();

        List<BatchDtos.PublicBatchDto> upcomingBatches = batchRepository.findUpcomingPublicBatches()
                .stream()
                .map(BatchDtos.PublicBatchDto::from)
                .toList();

        List<StudentJobApplication> apps = jobApplicationRepository.findByStudentUserIdWithJob(userId);
        Map<Long, StudentJobApplication> appByJobId = new HashMap<>();
        for (StudentJobApplication app : apps) {
            appByJobId.put(app.getJobOpportunity().getId(), app);
        }

        List<StudentDtos.StudentJobDto> placementDrives = jobRepository.findPublicJobs().stream()
                .map(job -> toStudentJobDto(job, appByJobId.get(job.getId())))
                .toList();

        int enrolledCount = enrollmentDtos.size();
        int avgProgress = enrolledCount == 0 ? 0 : Math.round((float) progressSum / enrolledCount);
        int avgAttendance = enrolledCount == 0 ? 0 : Math.round((float) attendanceSum / enrolledCount);
        int completionPct = calculateProfileCompletion(profile);

        StudentDtos.DashboardStatsDto stats = new StudentDtos.DashboardStatsDto(
                enrolledCount,
                avgProgress,
                avgAttendance,
                apps.size(),
                completionPct
        );

        return new StudentDtos.StudentDashboardDto(
                toProfileDto(user, profile),
                stats,
                enrollmentDtos,
                recommendedCourses,
                upcomingBatches,
                placementDrives
        );
    }

    @Transactional
    public StudentDtos.EnrollmentDto enrollInCourse(Long userId, Long courseId) {
        User user = getStudentUser(userId);
        if (!Boolean.TRUE.equals(user.getOnboardingCompleted())) {
            throw new IllegalStateException("Please complete your student onboarding profile before enrolling.");
        }
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found."));

        StudentEnrollment existing = enrollmentRepository.findByStudentUserIdAndCourseId(userId, courseId).orElse(null);
        if (existing != null) {
            return toEnrollmentDto(enrollmentRepository.findByStudentUserIdWithDetails(userId).stream()
                    .filter(e -> e.getId().equals(existing.getId()))
                    .findFirst()
                    .orElse(existing));
        }

        StudentEnrollment enrollment = new StudentEnrollment();
        enrollment.setStudentUser(user);
        enrollment.setCourse(course);
        batchRepository.findPublicBatchesByCourseId(courseId).stream().findFirst().ifPresent(enrollment::setBatch);
        enrollment.setEnrollmentStatus("ACTIVE");
        enrollment.setProgressPercent(5);
        enrollment.setAttendancePercent(100);
        StudentEnrollment saved = enrollmentRepository.save(enrollment);

        return enrollmentRepository.findByStudentUserIdWithDetails(userId).stream()
                .filter(e -> e.getId().equals(saved.getId()))
                .findFirst()
                .map(StudentService::toEnrollmentDto)
                .orElseGet(() -> toEnrollmentDto(saved));
    }

    @Transactional
    public StudentDtos.StudentJobDto applyToJob(Long userId, Long jobId) {
        User user = getStudentUser(userId);
        if (!Boolean.TRUE.equals(user.getOnboardingCompleted())) {
            throw new IllegalStateException("Please complete your student onboarding profile before applying.");
        }
        JobOpportunity job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job opportunity not found."));

        StudentJobApplication app = jobApplicationRepository.findByStudentUserIdAndJobOpportunityId(userId, jobId)
                .orElseGet(() -> {
                    StudentJobApplication created = new StudentJobApplication();
                    created.setStudentUser(user);
                    created.setJobOpportunity(job);
                    created.setStatus("APPLIED");
                    return jobApplicationRepository.save(created);
                });

        return toStudentJobDto(job, app);
    }

    @Transactional(readOnly = true)
    public List<StudentDtos.StudentJobDto> getMyApplications(Long userId) {
        getStudentUser(userId);
        return jobApplicationRepository.findByStudentUserIdWithJob(userId).stream()
                .map(app -> toStudentJobDto(app.getJobOpportunity(), app))
                .toList();
    }

    private User getStudentUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student account not found."));
    }

    private static int calculateProfileCompletion(StudentProfile profile) {
        if (profile == null) {
            return 15;
        }
        int score = 40; // basic details
        if (profile.getCollegeName() != null && !profile.getCollegeName().isBlank()) score += 15;
        if (profile.getDegree() != null && !profile.getDegree().isBlank()) score += 10;
        if (profile.getInterestedCourse() != null || (profile.getCareerTrack() != null && !profile.getCareerTrack().isBlank())) score += 15;
        if (profile.getResumeUrl() != null && !profile.getResumeUrl().isBlank()) score += 20;
        return Math.min(score, 100);
    }

    private static String trimOrNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }

    public static StudentDtos.StudentProfileDto toProfileDto(User user, StudentProfile p) {
        if (p == null) {
            return new StudentDtos.StudentProfileDto(
                    user.getId(),
                    user.getPhone(),
                    Boolean.TRUE.equals(user.getOnboardingCompleted()),
                    user.getFullName(),
                    user.getEmail(),
                    null,
                    true,
                    null,
                    null,
                    null,
                    StudentStatus.FRESHER,
                    0,
                    null,
                    null,
                    null,
                    null,
                    null,
                    null
            );
        }
        return new StudentDtos.StudentProfileDto(
                user.getId(),
                user.getPhone(),
                Boolean.TRUE.equals(user.getOnboardingCompleted()),
                p.getFullName(),
                p.getEmail(),
                p.getCity(),
                Boolean.TRUE.equals(p.getWhatsappConsent()),
                p.getCollegeName(),
                p.getDegree(),
                p.getGraduationYear(),
                p.getCurrentStatus(),
                p.getExperienceYears(),
                p.getCurrentCompany(),
                p.getInterestedCourse() != null ? p.getInterestedCourse().getId() : null,
                p.getInterestedCourse() != null ? p.getInterestedCourse().getTitle() : null,
                p.getCareerTrack(),
                p.getResumeUrl(),
                p.getResumeFileName()
        );
    }

    private static StudentDtos.EnrollmentDto toEnrollmentDto(StudentEnrollment e) {
        return new StudentDtos.EnrollmentDto(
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
        );
    }

    private static StudentDtos.StudentJobDto toStudentJobDto(JobOpportunity job, StudentJobApplication app) {
        return new StudentDtos.StudentJobDto(
                job.getId(),
                job.getCompany().getName(),
                job.getCompany().getIndustry(),
                job.getRoleTitle(),
                job.getLocation(),
                job.getCtcRange(),
                job.getEligibility(),
                job.getDriveDate(),
                app != null,
                app != null ? app.getStatus() : null,
                app != null ? app.getAppliedAt() : null
        );
    }
}

