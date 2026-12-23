package com.skillcure.auth;

import com.skillcure.common.exception.RateLimitExceededException;
import com.skillcure.common.exception.ResourceNotFoundException;
import com.skillcure.security.JwtService;
import com.skillcure.users.Role;
import com.skillcure.users.User;
import com.skillcure.users.UserRepository;
import com.skillcure.users.UserType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.function.Consumer;

@Service
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final OtpVerificationRepository otpRepository;
    private final StaffPasswordResetRepository staffResetRepository;
    private final OtpSender otpSender;
    private final EmailOtpSender emailOtpSender;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final FirebaseProperties firebaseProperties;
    private final FirebaseTokenVerifier firebaseTokenVerifier;
    private final int otpExpiryMinutes;
    private final int otpMaxAttempts;
    private final boolean exposeOtpInResponse;

    public AuthService(
            UserRepository userRepository,
            OtpVerificationRepository otpRepository,
            StaffPasswordResetRepository staffResetRepository,
            OtpSender otpSender,
            EmailOtpSender emailOtpSender,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            FirebaseProperties firebaseProperties,
            FirebaseTokenVerifier firebaseTokenVerifier,
            @Value("${app.otp.expiry-minutes:5}") int otpExpiryMinutes,
            @Value("${app.otp.max-attempts:5}") int otpMaxAttempts,
            @Value("${app.otp.expose-in-response:false}") boolean exposeOtpInResponse
    ) {
        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.staffResetRepository = staffResetRepository;
        this.otpSender = otpSender;
        this.emailOtpSender = emailOtpSender;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.firebaseProperties = firebaseProperties;
        this.firebaseTokenVerifier = firebaseTokenVerifier;
        this.otpExpiryMinutes = otpExpiryMinutes;
        this.otpMaxAttempts = otpMaxAttempts;
        this.exposeOtpInResponse = exposeOtpInResponse;
    }

    @Transactional
    public AuthDtos.SendOtpResponse sendStudentOtp(AuthDtos.SendOtpRequest request) {
        String normalizedPhone = PhoneNumberUtils.normalize(request.phone());

        long recentCount = otpRepository.countByPhoneAndCreatedAtAfter(
                normalizedPhone,
                Instant.now().minus(10, ChronoUnit.MINUTES)
        );
        if (recentCount >= 5) {
            throw new RateLimitExceededException("Too many OTP requests for this number. Please try again in a few minutes.");
        }

        User existing = userRepository.findByPhone(normalizedPhone).orElse(null);
        if (existing != null && existing.getUserType() != UserType.STUDENT) {
            throw new IllegalStateException("This mobile number belongs to a staff account. Please use staff email login.");
        }

        String code = createAndStoreOtp(v -> v.setPhone(normalizedPhone));
        otpSender.sendOtp(normalizedPhone, code);

        return new AuthDtos.SendOtpResponse(
                normalizedPhone,
                otpExpiryMinutes * 60L,
                existing != null,
                exposeOtpInResponse ? code : null
        );
    }

    @Transactional
    public AuthDtos.SendEmailOtpResponse sendStudentEmailOtp(AuthDtos.SendEmailOtpRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);

        long recentCount = otpRepository.countByEmailIgnoreCaseAndCreatedAtAfter(
                normalizedEmail,
                Instant.now().minus(10, ChronoUnit.MINUTES)
        );
        if (recentCount >= 5) {
            throw new RateLimitExceededException("Too many OTP requests for this email. Please try again in a few minutes.");
        }

        User existing = userRepository.findByEmailIgnoreCase(normalizedEmail).orElse(null);
        if (existing != null && existing.getUserType() != UserType.STUDENT) {
            throw new IllegalStateException("This email belongs to a staff account. Please use staff email login.");
        }

        String code = createAndStoreOtp(v -> v.setEmail(normalizedEmail));
        emailOtpSender.sendEmailOtp(normalizedEmail, code);

        return new AuthDtos.SendEmailOtpResponse(
                normalizedEmail,
                otpExpiryMinutes * 60L,
                existing != null,
                exposeOtpInResponse ? code : null
        );
    }

    @Transactional
    public AuthDtos.AuthResponse verifyStudentOtp(AuthDtos.VerifyOtpRequest request) {
        String normalizedPhone = PhoneNumberUtils.normalize(request.phone());
        OtpVerification verification = otpRepository
                .findTopByPhoneAndVerifiedAtIsNullOrderByCreatedAtDesc(normalizedPhone)
                .orElseThrow(() -> new BadCredentialsException("No active OTP found. Please request a new code."));

        validateAndConsumeOtp(verification, request.otp());
        return issueStudentAuthResponseByPhone(normalizedPhone);
    }

    @Transactional
    public AuthDtos.AuthResponse verifyStudentEmailOtp(AuthDtos.VerifyEmailOtpRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        OtpVerification verification = otpRepository
                .findTopByEmailIgnoreCaseAndVerifiedAtIsNullOrderByCreatedAtDesc(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("No active OTP found. Please request a new code."));

        validateAndConsumeOtp(verification, request.otp());
        return issueStudentAuthResponseByEmail(normalizedEmail);
    }

    @Transactional(readOnly = true)
    public AuthDtos.StudentAuthConfigResponse getStudentAuthConfig() {
        if (!firebaseProperties.isConfiguredForClient()) {
            return new AuthDtos.StudentAuthConfigResponse(true, false, null);
        }
        String authDomain = firebaseProperties.getAuthDomain().isEmpty()
                ? firebaseProperties.getProjectId() + ".firebaseapp.com"
                : firebaseProperties.getAuthDomain();
        return new AuthDtos.StudentAuthConfigResponse(
                true,
                true,
                new AuthDtos.FirebaseWebConfigDto(
                        firebaseProperties.getApiKey(),
                        authDomain,
                        firebaseProperties.getProjectId(),
                        firebaseProperties.getStorageBucket(),
                        firebaseProperties.getMessagingSenderId(),
                        firebaseProperties.getAppId()
                )
        );
    }

    @Transactional
    public AuthDtos.AuthResponse firebaseStudentLogin(AuthDtos.FirebaseLoginRequest request) {
        if (!firebaseProperties.isEnabled() || firebaseProperties.getProjectId().isEmpty()) {
            throw new IllegalStateException("Firebase Phone Auth is not configured on the server.");
        }
        FirebaseTokenVerifier.VerifiedPhoneToken verified = firebaseTokenVerifier.verifyPhoneToken(request.idToken());
        return issueStudentAuthResponseByPhone(verified.normalizedPhone());
    }

    private String createAndStoreOtp(Consumer<OtpVerification> targetSetter) {
        String code = String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
        OtpVerification verification = new OtpVerification();
        targetSetter.accept(verification);
        verification.setOtpHash(passwordEncoder.encode(code));
        verification.setPurpose("LOGIN");
        verification.setMaxAttempts(otpMaxAttempts);
        verification.setExpiresAt(Instant.now().plus(otpExpiryMinutes, ChronoUnit.MINUTES));
        otpRepository.save(verification);
        return code;
    }

    private void validateAndConsumeOtp(OtpVerification verification, String rawOtp) {
        if (verification.getExpiresAt().isBefore(Instant.now())) {
            throw new BadCredentialsException("OTP has expired. Please request a new code.");
        }
        if (verification.getAttempts() >= verification.getMaxAttempts()) {
            throw new BadCredentialsException("Maximum OTP verification attempts exceeded. Please request a new code.");
        }
        if (!passwordEncoder.matches(rawOtp, verification.getOtpHash())) {
            verification.setAttempts(verification.getAttempts() + 1);
            otpRepository.save(verification);
            throw new BadCredentialsException("Invalid OTP code.");
        }
        verification.setVerifiedAt(Instant.now());
        otpRepository.save(verification);
    }

    private AuthDtos.AuthResponse issueStudentAuthResponseByPhone(String normalizedPhone) {
        User user = userRepository.findByPhone(normalizedPhone).orElseGet(() -> {
            User created = new User();
            created.setUserType(UserType.STUDENT);
            created.setRole(Role.STUDENT);
            created.setPhone(normalizedPhone);
            created.setIsActive(true);
            created.setIsPhoneVerified(true);
            created.setOnboardingCompleted(false);
            return created;
        });
        user.setIsPhoneVerified(true);
        return finalizeStudentAuth(user);
    }

    private AuthDtos.AuthResponse issueStudentAuthResponseByEmail(String normalizedEmail) {
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail).orElseGet(() -> {
            User created = new User();
            created.setUserType(UserType.STUDENT);
            created.setRole(Role.STUDENT);
            created.setEmail(normalizedEmail);
            created.setIsActive(true);
            created.setIsPhoneVerified(false);
            created.setOnboardingCompleted(false);
            return created;
        });
        return finalizeStudentAuth(user);
    }

    private AuthDtos.AuthResponse finalizeStudentAuth(User user) {
        if (user.getUserType() != UserType.STUDENT) {
            throw new IllegalStateException("This account belongs to a staff member. Please use staff email login.");
        }
        if (!Boolean.TRUE.equals(user.getIsActive())) {
            throw new BadCredentialsException("This account has been deactivated. Please contact support.");
        }

        user.setLastLoginAt(Instant.now());
        User saved = userRepository.save(user);

        String token = jwtService.generateToken(saved);
        return new AuthDtos.AuthResponse(
                token,
                "Bearer",
                toSummary(saved),
                !Boolean.TRUE.equals(saved.getOnboardingCompleted())
        );
    }

    @Transactional
    public AuthDtos.AuthResponse staffLogin(AuthDtos.StaffLoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (user.getUserType() != UserType.STAFF || !user.getRole().isStaffRole()) {
            throw new BadCredentialsException("Please use Student mobile login for student accounts.");
        }
        if (!Boolean.TRUE.equals(user.getIsActive())) {
            throw new BadCredentialsException("Your staff account is inactive. Contact Super Admin.");
        }
        if (user.getPasswordHash() == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        user.setLastLoginAt(Instant.now());
        User saved = userRepository.save(user);

        String token = jwtService.generateToken(saved, Boolean.TRUE.equals(request.rememberMe()));
        return new AuthDtos.AuthResponse(token, "Bearer", toSummary(saved), false);
    }

    @Transactional
    public AuthDtos.StaffForgotPasswordResponse requestStaffPasswordReset(AuthDtos.StaffForgotPasswordRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail).orElse(null);
        if (user == null || user.getUserType() != UserType.STAFF || !Boolean.TRUE.equals(user.getIsActive())) {
            return new AuthDtos.StaffForgotPasswordResponse(
                    "If an active staff account matches this email, a reset code has been sent.",
                    null
            );
        }

        String code = String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
        StaffPasswordReset reset = new StaffPasswordReset();
        reset.setUser(user);
        reset.setTokenHash(passwordEncoder.encode(code));
        reset.setExpiresAt(Instant.now().plus(15, ChronoUnit.MINUTES));
        staffResetRepository.save(reset);

        emailOtpSender.sendStaffResetCode(normalizedEmail, code);

        return new AuthDtos.StaffForgotPasswordResponse(
                "If an active staff account matches this email, a reset code has been sent.",
                exposeOtpInResponse ? code : null
        );
    }

    @Transactional
    public void resetStaffPassword(AuthDtos.StaffResetPasswordRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("Invalid reset code or email."));
        if (user.getUserType() != UserType.STAFF || !Boolean.TRUE.equals(user.getIsActive())) {
            throw new BadCredentialsException("Invalid reset code or email.");
        }

        StaffPasswordReset reset = staffResetRepository
                .findTopByUserIdAndUsedAtIsNullOrderByCreatedAtDesc(user.getId())
                .orElseThrow(() -> new BadCredentialsException("No active password reset request found."));

        if (reset.getExpiresAt().isBefore(Instant.now())) {
            throw new BadCredentialsException("Reset code has expired. Please request a new one.");
        }
        if (!passwordEncoder.matches(request.resetCode().trim(), reset.getTokenHash())) {
            throw new BadCredentialsException("Invalid reset code.");
        }

        reset.setUsedAt(Instant.now());
        staffResetRepository.save(reset);

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserSummaryDto getUserSummary(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return toSummary(user);
    }

    public static AuthDtos.UserSummaryDto toSummary(User user) {
        return new AuthDtos.UserSummaryDto(
                user.getId(),
                user.getUserType(),
                user.getRole(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                Boolean.TRUE.equals(user.getIsActive()),
                Boolean.TRUE.equals(user.getOnboardingCompleted())
        );
    }
}

