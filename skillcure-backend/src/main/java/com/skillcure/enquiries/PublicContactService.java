package com.skillcure.enquiries;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PublicContactService {

    private final ContactEnquiryRepository contactEnquiryRepository;

    public PublicContactService(ContactEnquiryRepository contactEnquiryRepository) {
        this.contactEnquiryRepository = contactEnquiryRepository;
    }

    @Transactional
    public ContactDtos.ContactResponse saveContact(ContactDtos.ContactRequest request) {
        ContactEnquiry entity = new ContactEnquiry();
        entity.setFullName(request.fullName().trim());
        entity.setPhone(request.phone().replaceAll("[^0-9+]", ""));
        entity.setEmail(request.email().trim());
        entity.setCentrePreference(request.centrePreference());
        entity.setSubject(request.subject().trim());
        entity.setMessage(request.message().trim());
        entity.setConsentStatus(request.consentStatus());

        ContactEnquiry saved = contactEnquiryRepository.save(entity);
        return new ContactDtos.ContactResponse(
                saved.getId(),
                "Thank you for contacting SkillCure Academy. Our support team will reply within 1 business day."
        );
    }
}

