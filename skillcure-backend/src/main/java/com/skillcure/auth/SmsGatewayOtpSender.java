package com.skillcure.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.Map;

@Component
@ConditionalOnProperty(name = "app.otp.provider", havingValue = "sms")
public class SmsGatewayOtpSender implements OtpSender {

    private static final Logger log = LoggerFactory.getLogger(SmsGatewayOtpSender.class);

    private final RestClient restClient;
    private final String gatewayUrl;
    private final String apiKey;
    private final String senderId;
    private final int expiryMinutes;

    public SmsGatewayOtpSender(
            @Value("${app.otp.sms-gateway.url:}") String gatewayUrl,
            @Value("${app.otp.sms-gateway.api-key:}") String apiKey,
            @Value("${app.otp.sms-gateway.sender-id:SKLCUR}") String senderId,
            @Value("${app.otp.expiry-minutes:5}") int expiryMinutes
    ) {
        this.restClient = RestClient.create();
        this.gatewayUrl = gatewayUrl == null ? "" : gatewayUrl.trim();
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.senderId = senderId == null || senderId.isBlank() ? "SKLCUR" : senderId.trim();
        this.expiryMinutes = expiryMinutes > 0 ? expiryMinutes : 5;
    }

    @Override
    public void sendOtp(String normalizedPhone, String otpCode) {
        if (gatewayUrl.isEmpty() || apiKey.isEmpty()) {
            throw new IllegalStateException("SMS gateway URL/API key is not configured for app.otp.provider=sms.");
        }

        // Generic JSON payload compatible with webhook/gateway adapters (MSG91/Twilio proxy).
        try {
            restClient.post()
                    .uri(gatewayUrl)
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "to", normalizedPhone,
                            "senderId", senderId,
                            "message", "Your SkillCure Academy verification code is " + otpCode + ". Valid for " + expiryMinutes + " minutes."
                    ))
                    .retrieve()
                    .toBodilessEntity();

            log.info("Dispatched SMS OTP to {}", normalizedPhone);
        } catch (RestClientResponseException ex) {
            log.error("SMS gateway returned HTTP {}: {}", ex.getStatusCode().value(), ex.getResponseBodyAsString());
            throw new IllegalStateException("Failed to deliver SMS OTP via gateway. Please try again later.", ex);
        } catch (RestClientException ex) {
            log.error("Failed to call SMS gateway: {}", ex.getMessage());
            throw new IllegalStateException("Failed to reach SMS gateway service. Please try again later.", ex);
        }
    }
}

