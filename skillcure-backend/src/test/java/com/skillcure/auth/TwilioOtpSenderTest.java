package com.skillcure.auth;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class TwilioOtpSenderTest {

    @Test
    void shouldSendSmsUsingApiKeyAndFromNumber() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

        String expectedAuth = "Basic " + Base64.getEncoder()
                .encodeToString("SK123:secret123".getBytes(StandardCharsets.UTF_8));

        server.expect(requestTo("https://api.twilio.com/2010-04-01/Accounts/AC123/Messages.json"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header(HttpHeaders.AUTHORIZATION, expectedAuth))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_FORM_URLENCODED))
                .andExpect(content().string(containsString("To=%2B919876543210")))
                .andExpect(content().string(containsString("From=%2B14155550100")))
                .andExpect(content().string(containsString("123456")))
                .andExpect(content().string(containsString("Valid+for+5+minutes")))
                .andRespond(withSuccess("{\"sid\":\"SM123\"}", MediaType.APPLICATION_JSON));

        TwilioOtpSender sender = new TwilioOtpSender(
                builder.build(),
                "AC123",
                "SK123",
                "secret123",
                "",
                "+14155550100",
                "",
                5,
                "https://api.twilio.com"
        );

        sender.sendOtp("+919876543210", "123456");
        server.verify();
    }

    @Test
    void shouldSendSmsUsingMessagingServiceSid() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

        server.expect(requestTo("https://api.twilio.com/2010-04-01/Accounts/AC123/Messages.json"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().string(containsString("MessagingServiceSid=MG999")))
                .andRespond(withSuccess("{\"sid\":\"SM124\"}", MediaType.APPLICATION_JSON));

        TwilioOtpSender sender = new TwilioOtpSender(
                builder.build(),
                "AC123",
                "SK123",
                "secret123",
                "",
                "",
                "MG999",
                5,
                "https://api.twilio.com/"
        );

        sender.sendOtp("+919876543210", "654321");
        server.verify();
    }

    @Test
    void shouldFailCleanlyWhenConfigMissingOrTwilioReturnsError() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

        TwilioOtpSender missingAccount = new TwilioOtpSender(
                builder.build(), "", "SK123", "secret", "", "+14155550100", "", 5, "https://api.twilio.com");
        assertThatThrownBy(() -> missingAccount.sendOtp("+919876543210", "123456"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Account SID");

        TwilioOtpSender missingSecret = new TwilioOtpSender(
                builder.build(), "AC123", "SK123", "", "", "+14155550100", "", 5, "https://api.twilio.com");
        assertThatThrownBy(() -> missingSecret.sendOtp("+919876543210", "123456"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("API Key Secret");

        TwilioOtpSender missingSender = new TwilioOtpSender(
                builder.build(), "AC123", "SK123", "secret", "", "", "", 5, "https://api.twilio.com");
        assertThatThrownBy(() -> missingSender.sendOtp("+919876543210", "123456"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("From number");

        server.expect(requestTo("https://api.twilio.com/2010-04-01/Accounts/AC123/Messages.json"))
                .andRespond(withStatus(HttpStatus.BAD_REQUEST)
                        .body("{\"message\":\"Invalid To phone number\"}")
                        .contentType(MediaType.APPLICATION_JSON));

        TwilioOtpSender failingClient = new TwilioOtpSender(
                builder.build(), "AC123", "SK123", "secret", "", "+14155550100", "", 5, "https://api.twilio.com");
        assertThatThrownBy(() -> failingClient.sendOtp("+919876543210", "123456"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Failed to deliver SMS OTP via Twilio");
        server.verify();
    }

    @Test
    void shouldRegisterTwilioOtpSenderWhenProviderIsTwilio() {
        new ApplicationContextRunner()
                .withUserConfiguration(TwilioOtpSender.class, MockOtpSender.class, SmsGatewayOtpSender.class)
                .withPropertyValues("app.otp.provider=twilio")
                .run(context -> {
                    assertThat(context).hasSingleBean(OtpSender.class);
                    assertThat(context).hasSingleBean(TwilioOtpSender.class);
                    assertThat(context).doesNotHaveBean(MockOtpSender.class);
                    assertThat(context).doesNotHaveBean(SmsGatewayOtpSender.class);
                });
    }
}

