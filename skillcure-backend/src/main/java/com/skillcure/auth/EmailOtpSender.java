package com.skillcure.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Dispatches student login OTPs via SMTP (Gmail/Brevo/Resend SMTP), Brevo HTTPS API, Resend HTTPS API, or dev mock logging.
 */
@Service
public class EmailOtpSender {

    private static final Logger log = LoggerFactory.getLogger(EmailOtpSender.class);
    private static final String BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
    private static final String RESEND_API_URL = "https://api.resend.com/emails";

    private final String provider;
    private final String fromEmail;
    private final String fromName;
    private final String apiKey;
    private final String smtpHost;
    private final int expiryMinutes;
    private final JavaMailSender mailSender;
    private final RestClient restClient;

    public EmailOtpSender(
            @Value("${app.otp.email-provider:mock}") String provider,
            @Value("${app.otp.email.from:no-reply@skillcureacademy.com}") String fromEmail,
            @Value("${app.otp.email.from-name:SkillCure Academy}") String fromName,
            @Value("${app.otp.email.api-key:}") String apiKey,
            @Value("${spring.mail.host:}") String smtpHost,
            @Value("${app.otp.expiry-minutes:5}") int expiryMinutes,
            ObjectProvider<JavaMailSender> mailSenderProvider
    ) {
        this.provider = provider == null ? "mock" : provider.trim().toLowerCase(Locale.ROOT);
        this.fromEmail = fromEmail == null ? "" : fromEmail.trim();
        this.fromName = fromName == null || fromName.isBlank() ? "SkillCure Academy" : fromName.trim();
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.smtpHost = smtpHost == null ? "" : smtpHost.trim();
        this.expiryMinutes = expiryMinutes;
        this.mailSender = mailSenderProvider.getIfAvailable();
        this.restClient = RestClient.create();
    }

    public boolean isRealEmailConfigured() {
        return switch (provider) {
            case "smtp" -> mailSender != null && !smtpHost.isEmpty();
            case "brevo", "resend" -> !apiKey.isEmpty() && !fromEmail.isEmpty();
            default -> false;
        };
    }

    public void sendEmailOtp(String email, String otpCode) {
        String subject = otpCode + " is your SkillCure Academy login OTP";
        String textBody = buildPlainBody(otpCode);
        String htmlBody = buildHtmlBody(otpCode);

        dispatchEmail(email, subject, htmlBody, textBody, "[DEV EMAIL OTP] Email: " + email + " | Code: " + otpCode);
    }

    public void sendStaffResetCode(String email, String resetCode) {
        String subject = "SkillCure Staff CRM Password Reset Code";
        String textBody = "Use this verification code to reset your SkillCure Academy Staff CRM password: "
                + resetCode + "\n\nValid for 15 minutes.";
        String htmlBody = "<div style=\"font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px\">"
                + "<h2 style=\"margin:0 0 12px;color:#0f172a\">SkillCure Staff CRM Password Reset</h2>"
                + "<p style=\"color:#475569;margin:0 0 16px\">Enter the reset code below on the Staff Login screen:</p>"
                + "<div style=\"font-size:26px;font-weight:700;letter-spacing:5px;color:#0b1f3a;background:#faf8f3;border:1px solid #c59b27;padding:14px 20px;border-radius:10px;text-align:center\">"
                + resetCode
                + "</div>"
                + "<p style=\"color:#64748b;font-size:13px;margin:16px 0 0\">Valid for 15 minutes. If you did not request a reset, ignore this email.</p>"
                + "</div>";

        dispatchEmail(email, subject, htmlBody, textBody, "[DEV STAFF RESET] Email: " + email + " | Code: " + resetCode);
    }

    private void dispatchEmail(String email, String subject, String htmlBody, String textBody, String mockLog) {
        switch (provider) {
            case "smtp" -> sendViaSmtp(email, subject, textBody);
            case "brevo" -> sendViaBrevo(email, subject, htmlBody, textBody);
            case "resend" -> sendViaResend(email, subject, htmlBody, textBody);
            default -> log.info(mockLog);
        }
    }

    private void sendViaSmtp(String toEmail, String subject, String textBody) {
        if (mailSender == null || smtpHost.isEmpty()) {
            throw new IllegalStateException("SMTP mail sender is not configured. Check SPRING_MAIL_HOST / USERNAME / PASSWORD.");
        }
        SimpleMailMessage message = new SimpleMailMessage();
        if (!fromEmail.isEmpty()) {
            message.setFrom(fromEmail);
        }
        message.setTo(toEmail);
        message.setSubject(subject);
        message.setText(textBody);
        try {
            mailSender.send(message);
            log.info("Dispatched Email OTP via SMTP to {}", toEmail);
        } catch (MailException ex) {
            log.error("Failed to send Email OTP via SMTP: {}", ex.getMessage());
            throw new IllegalStateException("Failed to send Email OTP via SMTP. Please try again later.", ex);
        }
    }

    private void sendViaBrevo(String toEmail, String subject, String htmlBody, String textBody) {
        requireApiKey("brevo");
        try {
            restClient.post()
                    .uri(BREVO_API_URL)
                    .header("api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "sender", Map.of("name", fromName, "email", fromEmail),
                            "to", List.of(Map.of("email", toEmail)),
                            "subject", subject,
                            "htmlContent", htmlBody,
                            "textContent", textBody
                    ))
                    .retrieve()
                    .toBodilessEntity();
            log.info("Dispatched Email OTP via Brevo to {}", toEmail);
        } catch (RestClientResponseException ex) {
            log.error("Brevo API returned HTTP {}: {}", ex.getStatusCode().value(), ex.getResponseBodyAsString());
            throw new IllegalStateException("Failed to deliver Email OTP via Brevo. Please try again later.", ex);
        } catch (RestClientException ex) {
            log.error("Failed to call Brevo API: {}", ex.getMessage());
            throw new IllegalStateException("Failed to reach Brevo email service. Please try again later.", ex);
        }
    }

    private void sendViaResend(String toEmail, String subject, String htmlBody, String textBody) {
        requireApiKey("resend");
        String formattedFrom = fromName + " <" + fromEmail + ">";
        try {
            restClient.post()
                    .uri(RESEND_API_URL)
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "from", formattedFrom,
                            "to", List.of(toEmail),
                            "subject", subject,
                            "html", htmlBody,
                            "text", textBody
                    ))
                    .retrieve()
                    .toBodilessEntity();
            log.info("Dispatched Email OTP via Resend to {}", toEmail);
        } catch (RestClientResponseException ex) {
            log.error("Resend API returned HTTP {}: {}", ex.getStatusCode().value(), ex.getResponseBodyAsString());
            throw new IllegalStateException("Failed to deliver Email OTP via Resend. Please try again later.", ex);
        } catch (RestClientException ex) {
            log.error("Failed to call Resend API: {}", ex.getMessage());
            throw new IllegalStateException("Failed to reach Resend email service. Please try again later.", ex);
        }
    }

    private void requireApiKey(String providerName) {
        if (apiKey.isEmpty() || fromEmail.isEmpty()) {
            throw new IllegalStateException(
                    "Email OTP API key or sender email is not configured for app.otp.email-provider=" + providerName);
        }
    }

    private String buildPlainBody(String otpCode) {
        return "Your SkillCure Academy verification code is: " + otpCode
                + "\n\nThis code is valid for " + expiryMinutes + " minutes. Do not share it with anyone.";
    }

    private String buildHtmlBody(String otpCode) {
        return "<div style=\"font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px\">"
                + "<h2 style=\"margin:0 0 12px;color:#0f172a\">SkillCure Academy Verification</h2>"
                + "<p style=\"color:#475569;margin:0 0 16px\">Use the one-time passcode below to sign in to your student account:</p>"
                + "<div style=\"font-size:28px;font-weight:700;letter-spacing:6px;color:#2563eb;background:#eff6ff;padding:14px 20px;border-radius:10px;text-align:center\">"
                + otpCode
                + "</div>"
                + "<p style=\"color:#64748b;font-size:13px;margin:16px 0 0\">Valid for " + expiryMinutes
                + " minutes. If you did not request this code, you can ignore this email.</p>"
                + "</div>";
    }
}
