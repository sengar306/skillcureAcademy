package com.skillcure.auth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

/**
 * Dispatches SMS OTPs via Twilio's Programmable Messaging REST API using
 * either a Twilio API Key (SID + Secret) or Account Auth Token.
 */
@Component
@ConditionalOnProperty(name = "app.otp.provider", havingValue = "twilio")
public class TwilioOtpSender implements OtpSender {

    private static final Logger log = LoggerFactory.getLogger(TwilioOtpSender.class);
    private static final String DEFAULT_API_BASE_URL = "https://api.twilio.com";

    private final RestClient restClient;
    private final String apiBaseUrl;
    private final String accountSid;
    private final String apiKeySid;
    private final String apiKeySecret;
    private final String authToken;
    private final String fromNumber;
    private final String messagingServiceSid;
    private final int expiryMinutes;

    @Autowired
    public TwilioOtpSender(
            @Value("${app.otp.twilio.account-sid:}") String accountSid,
            @Value("${app.otp.twilio.api-key-sid:}") String apiKeySid,
            @Value("${app.otp.twilio.api-key-secret:}") String apiKeySecret,
            @Value("${app.otp.twilio.auth-token:}") String authToken,
            @Value("${app.otp.twilio.from-number:}") String fromNumber,
            @Value("${app.otp.twilio.messaging-service-sid:}") String messagingServiceSid,
            @Value("${app.otp.expiry-minutes:5}") int expiryMinutes,
            @Value("${app.otp.twilio.api-base-url:" + DEFAULT_API_BASE_URL + "}") String apiBaseUrl
    ) {
        this(
                RestClient.builder().build(),
                accountSid,
                apiKeySid,
                apiKeySecret,
                authToken,
                fromNumber,
                messagingServiceSid,
                expiryMinutes,
                apiBaseUrl
        );
    }

    TwilioOtpSender(
            RestClient restClient,
            String accountSid,
            String apiKeySid,
            String apiKeySecret,
            String authToken,
            String fromNumber,
            String messagingServiceSid,
            int expiryMinutes,
            String apiBaseUrl
    ) {
        this.restClient = restClient;
        this.accountSid = trimOrEmpty(accountSid);
        this.apiKeySid = trimOrEmpty(apiKeySid);
        this.apiKeySecret = trimOrEmpty(apiKeySecret);
        this.authToken = trimOrEmpty(authToken);
        this.fromNumber = trimOrEmpty(fromNumber);
        this.messagingServiceSid = trimOrEmpty(messagingServiceSid);
        this.expiryMinutes = expiryMinutes > 0 ? expiryMinutes : 5;
        String resolvedBase = trimOrEmpty(apiBaseUrl);
        if (resolvedBase.isEmpty()) {
            resolvedBase = DEFAULT_API_BASE_URL;
        }
        this.apiBaseUrl = resolvedBase.endsWith("/")
                ? resolvedBase.substring(0, resolvedBase.length() - 1)
                : resolvedBase;
    }

    @Override
    public void sendOtp(String normalizedPhone, String otpCode) {
        if (accountSid.isEmpty()) {
            throw new IllegalStateException("Twilio Account SID is not configured for app.otp.provider=twilio.");
        }

        String basicUsername;
        String basicPassword;
        if (!apiKeySid.isEmpty() || !apiKeySecret.isEmpty()) {
            if (apiKeySid.isEmpty() || apiKeySecret.isEmpty()) {
                throw new IllegalStateException("Both Twilio API Key SID and API Key Secret are required when using API Key authentication.");
            }
            basicUsername = apiKeySid;
            basicPassword = apiKeySecret;
        } else if (!authToken.isEmpty()) {
            basicUsername = accountSid;
            basicPassword = authToken;
        } else {
            throw new IllegalStateException("Twilio API Key (SID + Secret) or Auth Token is not configured for app.otp.provider=twilio.");
        }

        if (messagingServiceSid.isEmpty() && fromNumber.isEmpty()) {
            throw new IllegalStateException("Twilio From number or Messaging Service SID is not configured for app.otp.provider=twilio.");
        }

        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("To", normalizedPhone);
        if (!messagingServiceSid.isEmpty()) {
            form.add("MessagingServiceSid", messagingServiceSid);
        } else {
            form.add("From", fromNumber);
        }
        form.add("Body", "Your SkillCure Academy verification code is " + otpCode + ". Valid for " + expiryMinutes + " minutes.");

        String credentials = basicUsername + ":" + basicPassword;
        String basicHeader = "Basic " + Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));
        String url = apiBaseUrl + "/2010-04-01/Accounts/" + accountSid + "/Messages.json";

        try {
            restClient.post()
                    .uri(url)
                    .header(HttpHeaders.AUTHORIZATION, basicHeader)
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .toBodilessEntity();
            log.info("Dispatched Twilio SMS OTP to {}", normalizedPhone);
        } catch (RestClientResponseException ex) {
            log.error("Twilio SMS API returned HTTP {}: {}", ex.getStatusCode().value(), ex.getResponseBodyAsString());
            throw new IllegalStateException("Failed to deliver SMS OTP via Twilio. Please try again later.", ex);
        } catch (RestClientException ex) {
            log.error("Failed to call Twilio SMS API: {}", ex.getMessage());
            throw new IllegalStateException("Failed to reach Twilio SMS service. Please try again later.", ex);
        }
    }

    private static String trimOrEmpty(String value) {
        return value == null ? "" : value.trim();
    }
}

