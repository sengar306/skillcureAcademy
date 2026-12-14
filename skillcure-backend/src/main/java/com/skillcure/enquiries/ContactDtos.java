package com.skillcure.enquiries;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class ContactDtos {

    private ContactDtos() {}

    public record ContactRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 150)
            String fullName,

            @NotBlank(message = "Phone number is required")
            @Pattern(regexp = "^[0-9+\\-\\s]{8,20}$", message = "Enter a valid phone number")
            String phone,

            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email address")
            String email,

            @Size(max = 120)
            String centrePreference,

            @NotBlank(message = "Subject is required")
            @Size(min = 3, max = 200)
            String subject,

            @NotBlank(message = "Message is required")
            @Size(min = 10, max = 2000)
            String message,

            @AssertTrue(message = "Consent is required to respond to your message")
            boolean consentStatus
    ) {}

    public record ContactResponse(Long id, String message) {}
}

