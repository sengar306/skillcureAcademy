package com.skillcure.placements;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class PublicPlacementService {

    private final CompanyRepository companyRepository;
    private final JobOpportunityRepository jobOpportunityRepository;
    private final TestimonialRepository testimonialRepository;
    private final FaqRepository faqRepository;

    public PublicPlacementService(
            CompanyRepository companyRepository,
            JobOpportunityRepository jobOpportunityRepository,
            TestimonialRepository testimonialRepository,
            FaqRepository faqRepository
    ) {
        this.companyRepository = companyRepository;
        this.jobOpportunityRepository = jobOpportunityRepository;
        this.testimonialRepository = testimonialRepository;
        this.faqRepository = faqRepository;
    }

    public PlacementDtos.PlacementHighlightsDto getPlacementHighlights() {
        var partners = companyRepository.findByApprovedForPublicTrueOrderByDisplayOrderAsc().stream()
                .map(PlacementDtos.PartnerDto::from)
                .toList();
        var drives = jobOpportunityRepository.findPublicJobs().stream()
                .map(PlacementDtos.JobDriveDto::from)
                .toList();
        var testimonials = testimonialRepository.findByHasConsentTrueOrderByDisplayOrderAsc().stream()
                .map(PlacementDtos.TestimonialDto::from)
                .toList();
        return new PlacementDtos.PlacementHighlightsDto(partners, drives, testimonials);
    }

    public List<PlacementDtos.FaqDto> getGeneralFaqs() {
        return faqRepository.findByPublishedTrueAndCourseIdIsNullOrderByDisplayOrderAsc().stream()
                .map(PlacementDtos.FaqDto::from)
                .toList();
    }
}

