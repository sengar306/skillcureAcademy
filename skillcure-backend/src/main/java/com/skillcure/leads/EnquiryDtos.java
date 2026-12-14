package com.skillcure.leads;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class EnquiryDtos {

    private EnquiryDtos() {}

    public record CreateEnquiryRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 150, message = "Full name must be between 2 and 150 characters")
            String fullName,

            @NotBlank(message = "Phone number is required")
            @Pattern(regexp = "^[0-9+\\-\\s]{8,20}$", message = "Enter a valid contact phone number")
            String phone,

            @Email(message = "Enter a valid email address")
            @Size(max = 180)
            String email,

            String courseSlug,

            @Size(max = 60)
            String sourceCode,

            @Size(max = 1000)
            String remarks,

            @AssertTrue(message = "Communication consent is required to receive counselling details")
            boolean consentStatus,

            String utmSource,
            String utmMedium,
            String utmCampaign,
            String pageUrl
    ) {}

    public record EnquiryResponse(
            Long leadId,
            String status,
            boolean duplicateSubmission,
            String message
    ) {}
}

