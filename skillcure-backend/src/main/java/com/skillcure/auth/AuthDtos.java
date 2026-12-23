package com.skillcure.auth;

import com.skillcure.users.Role;
import com.skillcure.users.UserType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record SendOtpRequest(
            @NotBlank(message = "Mobile number is required")
            String phone
    ) {}

    public record SendOtpResponse(
            String phone,
            long expiresInSeconds,
            boolean existingAccount,
            String devOtp
    ) {}

    public record VerifyOtpRequest(
            @NotBlank(message = "Mobile number is required")
            String phone,
            @NotBlank(message = "OTP code is required")
            @Pattern(regexp = "^[0-9]{6}$", message = "OTP must be a 6-digit code")
            String otp
    ) {}

    public record SendEmailOtpRequest(
            @NotBlank(message = "Email address is required")
            @Email(message = "Please enter a valid email address")
            String email
    ) {}

    public record SendEmailOtpResponse(
            String email,
            long expiresInSeconds,
            boolean existingAccount,
            String devOtp
    ) {}

    public record VerifyEmailOtpRequest(
            @NotBlank(message = "Email address is required")
            @Email(message = "Please enter a valid email address")
            String email,
            @NotBlank(message = "OTP code is required")
            @Pattern(regexp = "^[0-9]{6}$", message = "OTP must be a 6-digit code")
            String otp
    ) {}

    public record FirebaseLoginRequest(
            @NotBlank(message = "Firebase ID token is required")
            String idToken
    ) {}

    public record FirebaseWebConfigDto(
            String apiKey,
            String authDomain,
            String projectId,
            String storageBucket,
            String messagingSenderId,
            String appId
    ) {}

    public record StudentAuthConfigResponse(
            boolean emailOtpEnabled,
            boolean firebaseEnabled,
            FirebaseWebConfigDto firebase
    ) {}

    public record StaffLoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Please enter a valid email address")
            String email,
            @NotBlank(message = "Password is required")
            String password,
            Boolean rememberMe
    ) {}

    public record StaffForgotPasswordRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Please enter a valid email address")
            String email
    ) {}

    public record StaffForgotPasswordResponse(
            String message,
            String devResetCode
    ) {}

    public record StaffResetPasswordRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Please enter a valid email address")
            String email,
            @NotBlank(message = "Reset code is required")
            String resetCode,
            @NotBlank(message = "New password is required")
            @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
            String newPassword
    ) {}

    public record UserSummaryDto(
            Long id,
            UserType userType,
            Role role,
            String fullName,
            String email,
            String phone,
            boolean active,
            boolean onboardingCompleted
    ) {}

    public record AuthResponse(
            String accessToken,
            String tokenType,
            UserSummaryDto user,
            boolean onboardingRequired
    ) {}
}

