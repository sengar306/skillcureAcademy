package com.skillcure.leads;

import com.skillcure.courses.Course;
import com.skillcure.courses.CourseRepository;
import com.skillcure.crm.LeadAssignmentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class PublicEnquiryService {

    private final LeadRepository leadRepository;
    private final LeadSourceRepository leadSourceRepository;
    private final CourseRepository courseRepository;
    private final LeadAssignmentService assignmentService;

    public PublicEnquiryService(
            LeadRepository leadRepository,
            LeadSourceRepository leadSourceRepository,
            CourseRepository courseRepository,
            LeadAssignmentService assignmentService
    ) {
        this.leadRepository = leadRepository;
        this.leadSourceRepository = leadSourceRepository;
        this.courseRepository = courseRepository;
        this.assignmentService = assignmentService;
    }

    @Transactional
    public EnquiryDtos.EnquiryResponse submitEnquiry(EnquiryDtos.CreateEnquiryRequest request) {
        String normalizedPhone = request.phone().replaceAll("[^0-9+]", "");
        boolean isDuplicate = leadRepository.existsByPhoneAndCreatedAtAfter(
                normalizedPhone,
                Instant.now().minus(24, ChronoUnit.HOURS)
        );

        String requestedCode = (request.sourceCode() != null && !request.sourceCode().isBlank())
                ? request.sourceCode().trim().toUpperCase()
                : (request.courseSlug() != null && !request.courseSlug().isBlank() ? "COURSE_DETAIL" : "WEBSITE_GENERAL");

        LeadSource source = leadSourceRepository.findByCode(requestedCode)
                .orElseGet(() -> leadSourceRepository.findByCode("WEBSITE_GENERAL")
                        .orElseThrow(() -> new IllegalStateException("Default lead source WEBSITE_GENERAL missing")));

        Course course = null;
        if (request.courseSlug() != null && !request.courseSlug().isBlank()) {
            course = courseRepository.findPublishedBySlug(request.courseSlug().trim()).orElse(null);
        }

        Lead lead = new Lead();
        lead.setFullName(request.fullName().trim());
        lead.setPhone(normalizedPhone);
        lead.setEmail(request.email() != null && !request.email().isBlank() ? request.email().trim() : null);
        lead.setCourse(course);
        lead.setSource(source);
        lead.setPlatform("WEBSITE");
        lead.setStatus(isDuplicate ? "DUPLICATE" : "NEW");
        lead.setRemarks(request.remarks() != null ? request.remarks().trim() : null);
        lead.setConsentStatus(request.consentStatus());
        lead.setUtmSource(request.utmSource());
        lead.setUtmMedium(request.utmMedium());
        lead.setUtmCampaign(request.utmCampaign());
        lead.setPageUrl(request.pageUrl());
        if (!isDuplicate) {
            assignmentService.autoAssignNewLead(lead);
        }

        Lead saved = leadRepository.save(lead);

        String message = isDuplicate
                ? "We already received your recent enquiry — our counsellor will reach out shortly."
                : "Thank you! Our SkillCure Academy counsellor will contact you shortly.";

        return new EnquiryDtos.EnquiryResponse(saved.getId(), saved.getStatus(), isDuplicate, message);
    }
}

