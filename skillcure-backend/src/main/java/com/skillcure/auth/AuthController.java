package com.skillcure.auth;

import com.skillcure.common.response.ApiResponse;
import com.skillcure.security.CustomUserPrincipal;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/student/config")
    public ApiResponse<AuthDtos.StudentAuthConfigResponse> studentAuthConfig() {
        return ApiResponse.ok(authService.getStudentAuthConfig());
    }

    @PostMapping("/student/send-otp")
    public ApiResponse<AuthDtos.SendOtpResponse> sendStudentOtp(@Valid @RequestBody AuthDtos.SendOtpRequest request) {
        return ApiResponse.ok("OTP sent successfully.", authService.sendStudentOtp(request));
    }

    @PostMapping("/student/verify-otp")
    public ApiResponse<AuthDtos.AuthResponse> verifyStudentOtp(@Valid @RequestBody AuthDtos.VerifyOtpRequest request) {
        return ApiResponse.ok("Login successful.", authService.verifyStudentOtp(request));
    }

    @PostMapping("/student/send-email-otp")
    public ApiResponse<AuthDtos.SendEmailOtpResponse> sendStudentEmailOtp(
            @Valid @RequestBody AuthDtos.SendEmailOtpRequest request
    ) {
        return ApiResponse.ok("OTP sent to your email.", authService.sendStudentEmailOtp(request));
    }

    @PostMapping("/student/verify-email-otp")
    public ApiResponse<AuthDtos.AuthResponse> verifyStudentEmailOtp(
            @Valid @RequestBody AuthDtos.VerifyEmailOtpRequest request
    ) {
        return ApiResponse.ok("Login successful.", authService.verifyStudentEmailOtp(request));
    }

    @PostMapping("/student/firebase-login")
    public ApiResponse<AuthDtos.AuthResponse> firebaseStudentLogin(
            @Valid @RequestBody AuthDtos.FirebaseLoginRequest request
    ) {
        return ApiResponse.ok("Login successful.", authService.firebaseStudentLogin(request));
    }

    @PostMapping("/staff/login")
    public ApiResponse<AuthDtos.AuthResponse> staffLogin(@Valid @RequestBody AuthDtos.StaffLoginRequest request) {
        return ApiResponse.ok("Staff login successful.", authService.staffLogin(request));
    }

    @PostMapping("/staff/forgot-password")
    public ApiResponse<AuthDtos.StaffForgotPasswordResponse> staffForgotPassword(
            @Valid @RequestBody AuthDtos.StaffForgotPasswordRequest request
    ) {
        AuthDtos.StaffForgotPasswordResponse resp = authService.requestStaffPasswordReset(request);
        return ApiResponse.ok(resp.message(), resp);
    }

    @PostMapping("/staff/reset-password")
    public ApiResponse<Void> staffResetPassword(@Valid @RequestBody AuthDtos.StaffResetPasswordRequest request) {
        authService.resetStaffPassword(request);
        return ApiResponse.ok("Password updated successfully. You can now sign in.", null);
    }

    @GetMapping("/me")
    public ApiResponse<AuthDtos.UserSummaryDto> currentUser(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ApiResponse.ok(authService.getUserSummary(principal.getUserId()));
    }
}

