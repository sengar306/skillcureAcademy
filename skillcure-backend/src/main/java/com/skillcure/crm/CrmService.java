package com.skillcure.crm;

import com.skillcure.common.exception.ResourceNotFoundException;
import com.skillcure.courses.Course;
import com.skillcure.courses.CourseRepository;
import com.skillcure.leads.Lead;
import com.skillcure.leads.LeadRepository;
import com.skillcure.leads.LeadSource;
import com.skillcure.leads.LeadSourceRepository;
import com.skillcure.meta.MetaIntegrationSettings;
import com.skillcure.meta.MetaIntegrationSettingsRepository;
import com.skillcure.security.CustomUserPrincipal;
import com.skillcure.users.Role;
import com.skillcure.users.User;
import com.skillcure.users.UserRepository;
import com.skillcure.users.UserType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class CrmService {

    private final LeadRepository leadRepository;
    private final LeadSourceRepository leadSourceRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final LeadNoteRepository noteRepository;
    private final LeadFollowUpRepository followUpRepository;
    private final CrmAuditLogRepository auditLogRepository;
    private final LeadAssignmentService assignmentService;
    private final MetaIntegrationSettingsRepository settingsRepository;

    public CrmService(
            LeadRepository leadRepository,
            LeadSourceRepository leadSourceRepository,
            CourseRepository courseRepository,
            UserRepository userRepository,
            LeadNoteRepository noteRepository,
            LeadFollowUpRepository followUpRepository,
            CrmAuditLogRepository auditLogRepository,
            LeadAssignmentService assignmentService,
            MetaIntegrationSettingsRepository settingsRepository
    ) {
        this.leadRepository = leadRepository;
        this.leadSourceRepository = leadSourceRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.noteRepository = noteRepository;
        this.followUpRepository = followUpRepository;
        this.auditLogRepository = auditLogRepository;
        this.assignmentService = assignmentService;
        this.settingsRepository = settingsRepository;
    }

    @Transactional(readOnly = true)
    public CrmDtos.LeadPageResponse searchLeads(
            CustomUserPrincipal principal,
            String search,
            Long courseId,
            String platform,
            String status,
            Long assignedToUserId,
            LocalDate dateFrom,
            LocalDate dateTo,
            String scope,
            String sortBy,
            String sortDir,
            int page,
            int size
    ) {
        List<Lead> filtered = filterAuthorizedLeads(
                principal, search, courseId, platform, status, assignedToUserId, dateFrom, dateTo, scope
        );

        Comparator<Lead> comparator = buildLeadComparator(sortBy);
        if (!"asc".equalsIgnoreCase(sortDir)) {
            comparator = comparator.reversed();
        }
        filtered.sort(comparator);

        int safeSize = Math.min(Math.max(size, 1), 100);
        int safePage = Math.max(page, 0);
        int fromIdx = safePage * safeSize;
        List<CrmDtos.CrmLeadDto> items;
        if (fromIdx >= filtered.size()) {
            items = List.of();
        } else {
            int toIdx = Math.min(fromIdx + safeSize, filtered.size());
            items = filtered.subList(fromIdx, toIdx).stream().map(CrmService::toLeadDto).toList();
        }
        int totalPages = (int) Math.ceil((double) filtered.size() / safeSize);

        return new CrmDtos.LeadPageResponse(items, filtered.size(), safePage, safeSize, totalPages);
    }

    @Transactional(readOnly = true)
    public CrmDtos.CrmLeadDto getLeadSummaryById(Long leadId, CustomUserPrincipal principal) {
        Lead lead = leadRepository.findByIdWithDetails(leadId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found."));
        assertCanAccessLead(lead, principal);
        return toLeadDto(lead);
    }

    @Transactional(readOnly = true)
    public CrmDtos.LeadDetailResponse getLeadDetails(Long leadId, CustomUserPrincipal principal) {
        Lead lead = leadRepository.findByIdWithDetails(leadId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found."));
        assertCanAccessLead(lead, principal);

        List<CrmDtos.LeadNoteDto> notes = noteRepository.findByLeadIdWithStaff(leadId).stream()
                .map(CrmService::toNoteDto)
                .toList();
        List<CrmDtos.FollowUpDto> followUps = followUpRepository.findByLeadIdWithDetails(leadId).stream()
                .map(CrmService::toFollowUpDto)
                .toList();
        List<CrmDtos.AuditLogDto> audits = auditLogRepository.findByEntityOrderByCreatedAtDesc("LEAD", leadId).stream()
                .map(CrmService::toAuditDto)
                .toList();

        return new CrmDtos.LeadDetailResponse(toLeadDto(lead), notes, followUps, audits);
    }

    @Transactional
    public CrmDtos.CrmLeadDto createManualLead(CrmDtos.CreateManualLeadRequest req, CustomUserPrincipal principal) {
        if (!canManageAssignments(principal.getRole())) {
            throw new AccessDeniedException("Only Admin or Manager can create manual CRM leads.");
        }
        User actor = getUser(principal.getUserId());
        LeadSource source = leadSourceRepository.findByCode("MANUAL")
                .orElseGet(() -> leadSourceRepository.findByCode("WEBSITE_GENERAL")
                        .orElseThrow(() -> new IllegalStateException("Default lead source missing.")));

        Course course = null;
        if (req.courseId() != null) {
            course = courseRepository.findById(req.courseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Course not found."));
        }

        Lead lead = new Lead();
        lead.setFullName(req.fullName().trim());
        lead.setPhone(req.phone().trim());
        lead.setEmail(trimToNull(req.email()));
        lead.setCourse(course);
        lead.setCourseInterestText(trimToNull(req.courseInterest()));
        lead.setSource(source);
        lead.setPlatform(req.platform() == null || req.platform().isBlank()
                ? "MANUAL" : req.platform().trim().toUpperCase(Locale.ROOT));
        lead.setCampaignName(trimToNull(req.campaignName()));
        lead.setStatus(LeadStatus.NEW);
        lead.setRemarks(trimToNull(req.remarks()));
        lead.setConsentStatus(true);

        if (req.assignedToUserId() != null) {
            User target = getUser(req.assignedToUserId());
            if (target.getUserType() != UserType.STAFF || !Boolean.TRUE.equals(target.getIsActive())) {
                throw new IllegalArgumentException("Assignee must be an active staff member.");
            }
            lead.setAssignedToUser(target);
            lead.setManager(target.getRole() == Role.MANAGER ? target : target.getManager());
        } else {
            assignmentService.autoAssignNewLead(lead);
        }

        Lead saved = leadRepository.save(lead);
        recordAudit(actor, "LEAD_CREATED", "LEAD", saved.getId(),
                "Manual lead created (" + saved.getPlatform() + ")");
        return getLeadSummaryById(saved.getId(), principal);
    }

    @Transactional
    public CrmDtos.CrmLeadDto updateLead(Long leadId, CrmDtos.UpdateCrmLeadRequest req, CustomUserPrincipal principal) {
        Lead lead = leadRepository.findByIdWithDetails(leadId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found."));
        assertCanAccessLead(lead, principal);
        User actor = getUser(principal.getUserId());

        List<String> changes = new ArrayList<>();
        if (req.fullName() != null && !req.fullName().isBlank()) {
            lead.setFullName(req.fullName().trim());
            changes.add("name");
        }
        if (req.phone() != null && !req.phone().isBlank()) {
            lead.setPhone(req.phone().trim());
            changes.add("phone");
        }
        if (req.email() != null) {
            lead.setEmail(trimToNull(req.email()));
            changes.add("email");
        }
        if (req.courseId() != null) {
            Course course = courseRepository.findById(req.courseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Course not found."));
            lead.setCourse(course);
            changes.add("course=" + course.getTitle());
        }
        if (req.courseInterest() != null) {
            lead.setCourseInterestText(trimToNull(req.courseInterest()));
        }
        if (req.remarks() != null) {
            String trimmed = trimToNull(req.remarks());
            if (!Objects.equals(trimmed, lead.getRemarks())) {
                lead.setRemarks(trimmed);
                changes.add(trimmed != null ? "Remark updated: \"" + truncate(trimmed, 120) + "\"" : "Remark cleared");
            }
        }
        if (req.status() != null && !req.status().isBlank()) {
            String nextStatus = LeadStatus.normalize(req.status());
            String prevStatus = lead.getStatus();
            if (!nextStatus.equals(prevStatus)) {
                lead.setStatus(nextStatus);
                if (Set.of(LeadStatus.CONTACTED, LeadStatus.INTERESTED, LeadStatus.ADMISSION_IN_PROGRESS, LeadStatus.CONVERTED)
                        .contains(nextStatus)) {
                    lead.setLastContactedAt(Instant.now());
                }
                changes.add("status: " + prevStatus + " -> " + nextStatus);
            }
        }

        if (Boolean.TRUE.equals(req.clearAssignee())) {
            if (!canManageAssignments(principal.getRole())) {
                throw new AccessDeniedException("Only Admin or Manager can unassign leads.");
            }
            lead.setAssignedToUser(null);
            changes.add("unassigned");
        } else if (req.assignedToUserId() != null) {
            if (!canManageAssignments(principal.getRole())) {
                throw new AccessDeniedException("Only Admin or Manager can assign leads.");
            }
            User target = getUser(req.assignedToUserId());
            assignmentService.assignLead(lead, target, actor);
        }

        leadRepository.save(lead);
        if (!changes.isEmpty()) {
            recordAudit(actor, "LEAD_UPDATED", "LEAD", leadId, String.join(", ", changes));
        }

        return getLeadSummaryById(leadId, principal);
    }

    @Transactional
    public int bulkAssignLeads(CrmDtos.BulkAssignRequest req, CustomUserPrincipal principal) {
        if (!canManageAssignments(principal.getRole())) {
            throw new AccessDeniedException("Only Admin or Manager can bulk assign leads.");
        }
        User actor = getUser(principal.getUserId());
        User target = getUser(req.assignedToUserId());

        int count = 0;
        for (Long leadId : req.leadIds()) {
            Lead lead = leadRepository.findByIdWithDetails(leadId)
                    .orElseThrow(() -> new ResourceNotFoundException("Lead not found: " + leadId));
            assertCanAccessLead(lead, principal);
            assignmentService.assignLead(lead, target, actor);
            count++;
        }
        return count;
    }

    @Transactional
    public CrmDtos.LeadNoteDto addNote(Long leadId, CrmDtos.CreateLeadNoteRequest req, CustomUserPrincipal principal) {
        Lead lead = leadRepository.findByIdWithDetails(leadId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found."));
        assertCanAccessLead(lead, principal);
        User actor = getUser(principal.getUserId());

        LeadNote note = new LeadNote();
        note.setLead(lead);
        note.setStaff(actor);
        note.setNote(req.note().trim());
        note.setIsInternal(req.isInternal() == null || req.isInternal());
        LeadNote saved = noteRepository.save(note);

        recordAudit(actor, "NOTE_ADDED", "LEAD", leadId, truncate(saved.getNote(), 180));
        return toNoteDto(saved);
    }

    @Transactional
    public CrmDtos.LeadDetailResponse logCall(
            Long leadId,
            CrmDtos.LogCallRequest req,
            CustomUserPrincipal principal
    ) {
        Lead lead = leadRepository.findByIdWithDetails(leadId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found."));
        assertCanAccessLead(lead, principal);
        User actor = getUser(principal.getUserId());

        String outcome = req.outcome().trim();
        String remark = trimToNull(req.remark());
        lead.setLastContactedAt(Instant.now());

        if (remark != null) {
            lead.setRemarks(remark);
        }
        if (req.status() != null && !req.status().isBlank()) {
            lead.setStatus(LeadStatus.normalize(req.status()));
        } else if (LeadStatus.NEW.equals(lead.getStatus()) || LeadStatus.NOT_CONTACTED.equals(lead.getStatus())) {
            lead.setStatus(LeadStatus.CONTACTED);
        }

        LeadNote note = new LeadNote();
        note.setLead(lead);
        note.setStaff(actor);
        note.setNote("📞 Call (" + outcome + ")" + (remark != null ? ": " + remark : ""));
        note.setIsInternal(true);
        noteRepository.save(note);

        if (req.nextFollowUpAt() != null) {
            User owner = lead.getAssignedToUser() != null ? lead.getAssignedToUser() : actor;
            LeadFollowUp fu = new LeadFollowUp();
            fu.setLead(lead);
            fu.setStaff(owner);
            fu.setScheduledAt(req.nextFollowUpAt());
            fu.setNotes(trimToNull(req.followUpNotes()) != null ? trimToNull(req.followUpNotes()) : ("Follow-up after call (" + outcome + ")"));
            fu.setStatus("PENDING");
            followUpRepository.save(fu);
            refreshNextFollowUp(lead);
            recordAudit(actor, "FOLLOW_UP_SCHEDULED", "LEAD", leadId,
                    "Scheduled for " + fu.getScheduledAt() + " · " + fu.getNotes());
        }

        leadRepository.save(lead);
        recordAudit(actor, "CALL_LOGGED", "LEAD", leadId,
                outcome + (remark != null ? " — Remark: " + truncate(remark, 150) : ""));
        return getLeadDetails(leadId, principal);
    }

    @Transactional(readOnly = true)
    public List<CrmDtos.FollowUpDto> listFollowUps(CustomUserPrincipal principal, String bucket) {
        Instant now = Instant.now();
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        Instant startOfToday = today.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant endOfToday = today.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);

        String normBucket = bucket == null ? "ALL" : bucket.trim().toUpperCase(Locale.ROOT);
        Set<Long> teamIds = resolveTeamIds(principal);

        return followUpRepository.findAllWithDetails().stream()
                .filter(f -> canAccessLead(f.getLead(), principal, teamIds) || f.getStaff().getId().equals(principal.getUserId()))
                .filter(f -> switch (normBucket) {
                    case "TODAY" -> "PENDING".equals(f.getStatus())
                            && !f.getScheduledAt().isBefore(startOfToday)
                            && f.getScheduledAt().isBefore(endOfToday);
                    case "OVERDUE" -> "PENDING".equals(f.getStatus()) && f.getScheduledAt().isBefore(now);
                    case "UPCOMING" -> "PENDING".equals(f.getStatus()) && !f.getScheduledAt().isBefore(now);
                    case "COMPLETED" -> "COMPLETED".equals(f.getStatus());
                    case "PENDING" -> "PENDING".equals(f.getStatus());
                    default -> true;
                })
                .map(CrmService::toFollowUpDto)
                .toList();
    }

    @Transactional
    public CrmDtos.FollowUpDto scheduleFollowUp(
            Long leadId,
            CrmDtos.CreateFollowUpRequest req,
            CustomUserPrincipal principal
    ) {
        Lead lead = leadRepository.findByIdWithDetails(leadId)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found."));
        assertCanAccessLead(lead, principal);
        User actor = getUser(principal.getUserId());

        User owner = actor;
        if (req.staffId() != null && !req.staffId().equals(actor.getId())) {
            if (!canManageAssignments(principal.getRole())) {
                throw new AccessDeniedException("Counsellors can only schedule follow-ups for themselves.");
            }
            owner = getUser(req.staffId());
        } else if (lead.getAssignedToUser() != null) {
            owner = lead.getAssignedToUser();
        }

        LeadFollowUp fu = new LeadFollowUp();
        fu.setLead(lead);
        fu.setStaff(owner);
        fu.setScheduledAt(req.scheduledAt());
        fu.setNotes(trimToNull(req.notes()));
        fu.setStatus("PENDING");
        LeadFollowUp saved = followUpRepository.save(fu);

        refreshNextFollowUp(lead);
        if (LeadStatus.NEW.equals(lead.getStatus()) || LeadStatus.NOT_CONTACTED.equals(lead.getStatus())) {
            lead.setStatus(LeadStatus.FOLLOW_UP_REQUIRED);
        }
        leadRepository.save(lead);

        recordAudit(actor, "FOLLOW_UP_SCHEDULED", "LEAD", leadId,
                "Scheduled for " + saved.getScheduledAt() + " (" + owner.getFullName() + ")");

        return followUpRepository.findByIdWithDetails(saved.getId())
                .map(CrmService::toFollowUpDto)
                .orElseGet(() -> toFollowUpDto(saved));
    }

    @Transactional
    public CrmDtos.FollowUpDto updateFollowUp(
            Long followUpId,
            CrmDtos.UpdateFollowUpRequest req,
            CustomUserPrincipal principal
    ) {
        LeadFollowUp fu = followUpRepository.findByIdWithDetails(followUpId)
                .orElseThrow(() -> new ResourceNotFoundException("Follow-up not found."));
        assertCanAccessLead(fu.getLead(), principal);
        User actor = getUser(principal.getUserId());

        if (req.scheduledAt() != null) {
            fu.setScheduledAt(req.scheduledAt());
        }
        if (req.notes() != null) {
            fu.setNotes(trimToNull(req.notes()));
        }
        if (req.status() != null && !req.status().isBlank()) {
            String next = req.status().trim().toUpperCase(Locale.ROOT);
            if (!Set.of("PENDING", "COMPLETED", "CANCELLED").contains(next)) {
                throw new IllegalArgumentException("Invalid follow-up status: " + next);
            }
            fu.setStatus(next);
            if ("COMPLETED".equals(next)) {
                fu.setCompletedAt(Instant.now());
            } else {
                fu.setCompletedAt(null);
            }
        }
        LeadFollowUp saved = followUpRepository.save(fu);
        refreshNextFollowUp(fu.getLead());
        leadRepository.save(fu.getLead());

        recordAudit(actor, "FOLLOW_UP_UPDATED", "LEAD", fu.getLead().getId(),
                "Follow-up #" + followUpId + " -> " + saved.getStatus());
        return toFollowUpDto(saved);
    }

    @Transactional(readOnly = true)
    public CrmDtos.CrmAnalyticsDto getAnalytics(CustomUserPrincipal principal) {
        List<Lead> leads = filterAuthorizedLeads(principal, null, null, null, null, null, null, null, "all");
        List<CrmDtos.FollowUpDto> followUps = listFollowUps(principal, "ALL");

        Instant now = Instant.now();
        LocalDate todayUtc = LocalDate.now(ZoneOffset.UTC);
        Instant startOfToday = todayUtc.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant endOfToday = todayUtc.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);

        long total = leads.size();
        long newCount = 0;
        long contactedCount = 0;
        long interestedCount = 0;
        long convertedCount = 0;
        long lostCount = 0;
        long todayCount = 0;

        Map<LocalDate, Long> dateCounts = new LinkedHashMap<>();
        for (int i = 13; i >= 0; i--) {
            dateCounts.put(todayUtc.minusDays(i), 0L);
        }
        Map<String, Long> platformCounts = new LinkedHashMap<>();
        Map<String, Long> statusCounts = new LinkedHashMap<>();
        Map<String, List<Lead>> campaignBuckets = new LinkedHashMap<>();

        for (Lead l : leads) {
            String st = l.getStatus() == null ? LeadStatus.NEW : l.getStatus();
            statusCounts.merge(st, 1L, Long::sum);

            switch (st) {
                case LeadStatus.NEW, LeadStatus.NOT_CONTACTED -> newCount++;
                case LeadStatus.CONTACTED, LeadStatus.FOLLOW_UP_REQUIRED, "COUNSELLING_SCHEDULED" -> contactedCount++;
                case LeadStatus.INTERESTED, LeadStatus.ADMISSION_IN_PROGRESS -> interestedCount++;
                case LeadStatus.CONVERTED -> convertedCount++;
                case LeadStatus.LOST, LeadStatus.NOT_INTERESTED, "CLOSED" -> lostCount++;
                default -> {}
            }

            if (l.getCreatedAt() != null) {
                if (!l.getCreatedAt().isBefore(startOfToday) && l.getCreatedAt().isBefore(endOfToday)) {
                    todayCount++;
                }
                LocalDate d = l.getCreatedAt().atZone(ZoneOffset.UTC).toLocalDate();
                if (dateCounts.containsKey(d)) {
                    dateCounts.put(d, dateCounts.get(d) + 1);
                }
            }

            String plat = l.getPlatform() == null ? "WEBSITE" : l.getPlatform();
            platformCounts.merge(plat, 1L, Long::sum);

            if (l.getCampaignId() != null || l.getCampaignName() != null) {
                String key = (l.getCampaignId() != null ? l.getCampaignId() : "") + "|"
                        + (l.getCampaignName() != null ? l.getCampaignName() : "Meta Campaign") + "|" + plat;
                campaignBuckets.computeIfAbsent(key, k -> new ArrayList<>()).add(l);
            }
        }

        long pendingFu = followUps.stream().filter(f -> "PENDING".equals(f.status())).count();
        long overdueFu = followUps.stream()
                .filter(f -> "PENDING".equals(f.status()) && f.scheduledAt().isBefore(now))
                .count();
        long todayFu = followUps.stream()
                .filter(f -> "PENDING".equals(f.status())
                        && !f.scheduledAt().isBefore(startOfToday)
                        && f.scheduledAt().isBefore(endOfToday))
                .count();

        List<CrmDtos.DateCountPoint> leadsByDate = dateCounts.entrySet().stream()
                .map(e -> new CrmDtos.DateCountPoint(e.getKey().toString(), e.getValue()))
                .toList();

        List<CrmDtos.LabelCountPoint> platformDist = platformCounts.entrySet().stream()
                .map(e -> new CrmDtos.LabelCountPoint(e.getKey(), e.getValue()))
                .toList();

        List<CrmDtos.LabelCountPoint> statusDist = statusCounts.entrySet().stream()
                .map(e -> new CrmDtos.LabelCountPoint(e.getKey(), e.getValue()))
                .toList();

        List<CrmDtos.CampaignMetricDto> campaigns = buildCampaignMetrics(campaignBuckets);
        List<CrmDtos.StaffPerformanceDto> staffPerf = buildStaffPerformance(leads, principal);

        return new CrmDtos.CrmAnalyticsDto(
                total,
                newCount,
                contactedCount,
                interestedCount,
                convertedCount,
                lostCount,
                todayCount,
                pendingFu,
                overdueFu,
                todayFu,
                leadsByDate,
                platformDist,
                statusDist,
                campaigns,
                staffPerf
        );
    }

    @Transactional(readOnly = true)
    public List<CrmDtos.CampaignMetricDto> getCampaignMetrics(CustomUserPrincipal principal) {
        return getAnalytics(principal).campaignPerformance();
    }

    @Transactional(readOnly = true)
    public List<CrmDtos.CounsellorOptionDto> listAssignableCounsellors(CustomUserPrincipal principal) {
        if (!canManageAssignments(principal.getRole())) {
            throw new AccessDeniedException("Only Admin or Manager can view assignable counsellors.");
        }
        Set<Long> teamIds = resolveTeamIds(principal);
        return userRepository.findAllByUserTypeOrderByCreatedAtDesc(UserType.STAFF).stream()
                .filter(u -> Boolean.TRUE.equals(u.getIsActive()))
                .filter(u -> u.getRole() == Role.COUNSELLOR || u.getRole() == Role.MANAGER)
                .filter(u -> principal.getRole().isAdminLevel() || teamIds.contains(u.getId()))
                .map(u -> new CrmDtos.CounsellorOptionDto(
                        u.getId(),
                        u.getFullName(),
                        u.getEmail(),
                        u.getRole().name(),
                        Boolean.TRUE.equals(u.getAvailableForAssignment()),
                        u.getManager() != null ? u.getManager().getId() : null,
                        u.getManager() != null ? u.getManager().getFullName() : null,
                        leadRepository.countByAssignedToUserIdAndStatusIn(u.getId(), new ArrayList<>(LeadStatus.OPEN_STATUSES))
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public CrmDtos.AssignmentRulesDto getAssignmentRules(CustomUserPrincipal principal) {
        if (!canManageAssignments(principal.getRole())) {
            throw new AccessDeniedException("Only Admin or Manager can view assignment rules.");
        }
        MetaIntegrationSettings s = settingsRepository.findById(1L).orElse(null);
        List<CrmDtos.CounsellorOptionDto> counsellors = listAssignableCounsellors(principal);
        return new CrmDtos.AssignmentRulesDto(
                s == null || Boolean.TRUE.equals(s.getRoundRobinEnabled()),
                s != null && s.getDefaultAssigneeUser() != null ? s.getDefaultAssigneeUser().getId() : null,
                s != null && s.getDefaultAssigneeUser() != null ? s.getDefaultAssigneeUser().getFullName() : null,
                counsellors
        );
    }

    @Transactional
    public CrmDtos.AssignmentRulesDto updateAssignmentRules(
            CrmDtos.UpdateAssignmentRulesRequest req,
            CustomUserPrincipal principal
    ) {
        if (!principal.getRole().isAdminLevel()) {
            throw new AccessDeniedException("Only Admin can update global assignment rules.");
        }
        User actor = getUser(principal.getUserId());
        MetaIntegrationSettings s = settingsRepository.findById(1L).orElseGet(() -> {
            MetaIntegrationSettings created = new MetaIntegrationSettings();
            created.setId(1L);
            return created;
        });
        if (req.roundRobinEnabled() != null) {
            s.setRoundRobinEnabled(req.roundRobinEnabled());
        }
        if (req.defaultAssigneeUserId() != null) {
            User def = getUser(req.defaultAssigneeUserId());
            s.setDefaultAssigneeUser(def);
        }
        s.setUpdatedByUser(actor);
        settingsRepository.save(s);

        recordAudit(actor, "ASSIGNMENT_RULES_UPDATED", "META_SETTINGS", 1L,
                "roundRobin=" + s.getRoundRobinEnabled());
        return getAssignmentRules(principal);
    }

    @Transactional(readOnly = true)
    public String exportLeadsCsv(
            CustomUserPrincipal principal,
            String search,
            Long courseId,
            String platform,
            String status,
            Long assignedToUserId,
            LocalDate dateFrom,
            LocalDate dateTo,
            String scope
    ) {
        if (!canManageAssignments(principal.getRole())) {
            throw new AccessDeniedException("Only Admin or Manager can export lead reports.");
        }
        List<Lead> leads = filterAuthorizedLeads(
                principal, search, courseId, platform, status, assignedToUserId, dateFrom, dateTo, scope
        );
        StringBuilder sb = new StringBuilder();
        sb.append("Lead ID,Meta Lead ID,Student Name,Phone,Email,Course Interested,Platform,Source,Campaign,Ad Set ID,Ad ID,Assigned Staff,Status,Next Follow-up,Created At\n");
        for (Lead l : leads) {
            sb.append(l.getId()).append(',')
                    .append(csv(l.getMetaLeadId())).append(',')
                    .append(csv(l.getFullName())).append(',')
                    .append(csv(l.getPhone())).append(',')
                    .append(csv(l.getEmail())).append(',')
                    .append(csv(l.getCourse() != null ? l.getCourse().getTitle() : l.getCourseInterestText())).append(',')
                    .append(csv(l.getPlatform())).append(',')
                    .append(csv(l.getSource() != null ? l.getSource().getName() : "")).append(',')
                    .append(csv(l.getCampaignName() != null ? l.getCampaignName() : l.getCampaignId())).append(',')
                    .append(csv(l.getAdSetId())).append(',')
                    .append(csv(l.getAdId())).append(',')
                    .append(csv(l.getAssignedToUser() != null ? l.getAssignedToUser().getFullName() : "Unassigned")).append(',')
                    .append(csv(l.getStatus())).append(',')
                    .append(csv(l.getNextFollowUpAt() != null ? l.getNextFollowUpAt().toString() : "")).append(',')
                    .append(csv(l.getCreatedAt() != null ? l.getCreatedAt().toString() : ""))
                    .append('\n');
        }
        return sb.toString();
    }

    private List<Lead> filterAuthorizedLeads(
            CustomUserPrincipal principal,
            String search,
            Long courseId,
            String platform,
            String status,
            Long assignedToUserId,
            LocalDate dateFrom,
            LocalDate dateTo,
            String scope
    ) {
        Set<Long> teamIds = resolveTeamIds(principal);
        String q = search == null || search.isBlank() ? null : search.trim().toLowerCase(Locale.ROOT);
        String platFilter = platform == null || platform.isBlank() ? null : platform.trim().toUpperCase(Locale.ROOT);
        String statusFilter = status == null || status.isBlank() ? null : status.trim().toUpperCase(Locale.ROOT);
        boolean mineOnly = "mine".equalsIgnoreCase(scope);
        Instant fromInst = dateFrom != null ? dateFrom.atStartOfDay().toInstant(ZoneOffset.UTC) : null;
        Instant toInst = dateTo != null ? dateTo.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC) : null;

        List<Lead> out = new ArrayList<>();
        for (Lead l : leadRepository.findAllWithDetails()) {
            if (!canAccessLead(l, principal, teamIds)) continue;
            if (mineOnly && (l.getAssignedToUser() == null || !l.getAssignedToUser().getId().equals(principal.getUserId()))) {
                continue;
            }
            if (courseId != null && (l.getCourse() == null || !l.getCourse().getId().equals(courseId))) continue;
            if (platFilter != null && !platFilter.equalsIgnoreCase(l.getPlatform())) continue;
            if (statusFilter != null && !statusFilter.equalsIgnoreCase(l.getStatus())) continue;
            if (assignedToUserId != null && (l.getAssignedToUser() == null || !l.getAssignedToUser().getId().equals(assignedToUserId))) {
                continue;
            }
            if (fromInst != null && l.getCreatedAt().isBefore(fromInst)) continue;
            if (toInst != null && !l.getCreatedAt().isBefore(toInst)) continue;
            if (q != null) {
                boolean match = contains(l.getFullName(), q)
                        || contains(l.getPhone(), q)
                        || contains(l.getEmail(), q)
                        || contains(l.getMetaLeadId(), q)
                        || contains(l.getCampaignName(), q)
                        || contains(l.getCampaignId(), q)
                        || contains(l.getCourseInterestText(), q)
                        || (l.getCourse() != null && contains(l.getCourse().getTitle(), q));
                if (!match) continue;
            }
            out.add(l);
        }
        return out;
    }

    private List<CrmDtos.CampaignMetricDto> buildCampaignMetrics(Map<String, List<Lead>> buckets) {
        List<CrmDtos.CampaignMetricDto> list = new ArrayList<>();
        for (Map.Entry<String, List<Lead>> entry : buckets.entrySet()) {
            String[] parts = entry.getKey().split("\\|", -1);
            String cId = parts[0].isEmpty() ? "—" : parts[0];
            String cName = parts[1];
            String plat = parts[2];
            List<Lead> group = entry.getValue();
            long total = group.size();
            long interested = group.stream()
                    .filter(l -> Set.of(LeadStatus.INTERESTED, LeadStatus.ADMISSION_IN_PROGRESS).contains(l.getStatus()))
                    .count();
            long converted = group.stream().filter(l -> LeadStatus.CONVERTED.equals(l.getStatus())).count();
            double rate = total == 0 ? 0.0 : Math.round((converted * 1000.0) / total) / 10.0;
            list.add(new CrmDtos.CampaignMetricDto(cId, cName, plat, total, interested, converted, rate));
        }
        list.sort(Comparator.comparingLong(CrmDtos.CampaignMetricDto::totalLeads).reversed());
        return list;
    }

    private List<CrmDtos.StaffPerformanceDto> buildStaffPerformance(List<Lead> leads, CustomUserPrincipal principal) {
        Set<Long> teamIds = resolveTeamIds(principal);
        List<User> staffMembers = userRepository.findAllByUserTypeOrderByCreatedAtDesc(UserType.STAFF).stream()
                .filter(u -> u.getRole() == Role.COUNSELLOR || u.getRole() == Role.MANAGER || u.getRole() == Role.ADMIN)
                .filter(u -> principal.getRole().isAdminLevel() || teamIds.contains(u.getId()))
                .toList();

        List<CrmDtos.StaffPerformanceDto> result = new ArrayList<>();
        for (User u : staffMembers) {
            List<Lead> owned = leads.stream()
                    .filter(l -> l.getAssignedToUser() != null && l.getAssignedToUser().getId().equals(u.getId()))
                    .toList();
            long total = owned.size();
            long active = owned.stream()
                    .filter(l -> Set.of(LeadStatus.CONTACTED, LeadStatus.INTERESTED, LeadStatus.ADMISSION_IN_PROGRESS, LeadStatus.FOLLOW_UP_REQUIRED)
                            .contains(l.getStatus()))
                    .count();
            long converted = owned.stream().filter(l -> LeadStatus.CONVERTED.equals(l.getStatus())).count();
            double rate = total == 0 ? 0.0 : Math.round((converted * 1000.0) / total) / 10.0;
            result.add(new CrmDtos.StaffPerformanceDto(
                    u.getId(),
                    u.getFullName(),
                    u.getRole().name(),
                    Boolean.TRUE.equals(u.getAvailableForAssignment()),
                    total,
                    active,
                    converted,
                    rate
            ));
        }
        result.sort(Comparator.comparingLong(CrmDtos.StaffPerformanceDto::totalAssigned).reversed());
        return result;
    }

    private void assertCanAccessLead(Lead lead, CustomUserPrincipal principal) {
        if (!canAccessLead(lead, principal, resolveTeamIds(principal))) {
            throw new AccessDeniedException("You do not have access to this lead.");
        }
    }

    private boolean canAccessLead(Lead lead, CustomUserPrincipal principal, Set<Long> teamIds) {
        Role role = principal.getRole();
        if (role.isAdminLevel()) {
            return true;
        }
        if (role == Role.MANAGER) {
            if (lead.getAssignedToUser() == null) return true;
            if (lead.getManager() != null && lead.getManager().getId().equals(principal.getUserId())) return true;
            return teamIds.contains(lead.getAssignedToUser().getId());
        }
        if (role == Role.COUNSELLOR) {
            if (lead.getAssignedToUser() == null) return true;
            if ("WEBSITE".equalsIgnoreCase(lead.getPlatform()) || "STUDENT_PORTAL".equalsIgnoreCase(lead.getPlatform())) {
                return true;
            }
            return lead.getAssignedToUser().getId().equals(principal.getUserId());
        }
        return false;
    }

    private Set<Long> resolveTeamIds(CustomUserPrincipal principal) {
        if (principal.getRole() != Role.MANAGER) {
            return Set.of(principal.getUserId());
        }
        Set<Long> ids = new HashSet<>();
        ids.add(principal.getUserId());
        userRepository.findAllByManagerId(principal.getUserId()).forEach(u -> ids.add(u.getId()));
        return ids;
    }

    private static boolean canManageAssignments(Role role) {
        return role.isAdminLevel() || role == Role.MANAGER;
    }

    private void refreshNextFollowUp(Lead lead) {
        Instant next = followUpRepository
                .findTopByLeadIdAndStatusOrderByScheduledAtAsc(lead.getId(), "PENDING")
                .map(LeadFollowUp::getScheduledAt)
                .orElse(null);
        lead.setNextFollowUpAt(next);
    }

    private void recordAudit(User actor, String action, String entityType, Long entityId, String details) {
        CrmAuditLog log = new CrmAuditLog();
        log.setStaff(actor);
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityId(entityId);
        log.setDetails(truncate(details, 950));
        auditLogRepository.save(log);
    }

    private User getUser(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Staff user not found."));
    }

    private static Comparator<Lead> buildLeadComparator(String sortBy) {
        String key = sortBy == null ? "createdAt" : sortBy.trim();
        return switch (key) {
            case "fullName" -> Comparator.comparing(l -> safeStr(l.getFullName()), String.CASE_INSENSITIVE_ORDER);
            case "status" -> Comparator.comparing(l -> safeStr(l.getStatus()), String.CASE_INSENSITIVE_ORDER);
            case "platform" -> Comparator.comparing(l -> safeStr(l.getPlatform()), String.CASE_INSENSITIVE_ORDER);
            case "nextFollowUpAt" -> Comparator.comparing(Lead::getNextFollowUpAt, Comparator.nullsLast(Comparator.naturalOrder()));
            case "id" -> Comparator.comparing(Lead::getId);
            default -> Comparator.comparing(Lead::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder()));
        };
    }

    public static CrmDtos.CrmLeadDto toLeadDto(Lead l) {
        String courseInterest = l.getCourse() != null ? l.getCourse().getTitle() : l.getCourseInterestText();
        return new CrmDtos.CrmLeadDto(
                l.getId(),
                l.getMetaLeadId(),
                l.getFullName(),
                l.getPhone(),
                l.getEmail(),
                l.getCourse() != null ? l.getCourse().getId() : null,
                courseInterest,
                l.getSource() != null ? l.getSource().getCode() : null,
                l.getSource() != null ? l.getSource().getName() : null,
                l.getPlatform(),
                l.getPageId(),
                l.getFormId(),
                l.getCampaignId(),
                l.getCampaignName(),
                l.getAdSetId(),
                l.getAdId(),
                l.getAssignedToUser() != null ? l.getAssignedToUser().getId() : null,
                l.getAssignedToUser() != null ? l.getAssignedToUser().getFullName() : null,
                l.getManager() != null ? l.getManager().getId() : null,
                l.getManager() != null ? l.getManager().getFullName() : null,
                l.getStatus(),
                l.getRemarks(),
                l.getNextFollowUpAt(),
                l.getLastContactedAt(),
                l.getMetaCreatedAt(),
                l.getCreatedAt(),
                l.getUpdatedAt()
        );
    }

    private static CrmDtos.LeadNoteDto toNoteDto(LeadNote n) {
        return new CrmDtos.LeadNoteDto(
                n.getId(),
                n.getLead().getId(),
                n.getStaff().getId(),
                n.getStaff().getFullName(),
                n.getNote(),
                Boolean.TRUE.equals(n.getIsInternal()),
                n.getCreatedAt()
        );
    }

    private static CrmDtos.FollowUpDto toFollowUpDto(LeadFollowUp f) {
        Lead l = f.getLead();
        String course = l.getCourse() != null ? l.getCourse().getTitle() : l.getCourseInterestText();
        return new CrmDtos.FollowUpDto(
                f.getId(),
                l.getId(),
                l.getFullName(),
                l.getPhone(),
                course,
                l.getStatus(),
                f.getStaff().getId(),
                f.getStaff().getFullName(),
                f.getScheduledAt(),
                f.getNotes(),
                f.getStatus(),
                f.getCompletedAt(),
                f.getCreatedAt()
        );
    }

    private static CrmDtos.AuditLogDto toAuditDto(CrmAuditLog a) {
        return new CrmDtos.AuditLogDto(
                a.getId(),
                a.getStaff() != null ? a.getStaff().getId() : null,
                a.getStaff() != null ? a.getStaff().getFullName() : "System",
                a.getAction(),
                a.getEntityType(),
                a.getEntityId(),
                a.getDetails(),
                a.getCreatedAt()
        );
    }

    private static boolean contains(String haystack, String needleLower) {
        return haystack != null && haystack.toLowerCase(Locale.ROOT).contains(needleLower);
    }

    private static String safeStr(String s) {
        return s == null ? "" : s;
    }

    private static String trimToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }

    private static String truncate(String s, int max) {
        if (s == null) return null;
        return s.length() <= max ? s : s.substring(0, max);
    }

    private static String csv(String v) {
        if (v == null) return "";
        String escaped = v.replace("\"", "\"\"");
        if (escaped.contains(",") || escaped.contains("\"") || escaped.contains("\n")) {
            return "\"" + escaped + "\"";
        }
        return escaped;
    }
}
