package com.skillcure.auth;

public interface OtpSender {
    void sendOtp(String normalizedPhone, String otpCode);
}

