package com.skillcure;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Phase2AuthAndPortalsIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldCompleteStudentOtpLoginOnboardingAndDashboardFlow() throws Exception {
        MvcResult sendOtpResult = mockMvc.perform(post("/api/v1/auth/student/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"9876501234\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.phone").value("+919876501234"))
                .andExpect(jsonPath("$.data.devOtp").isNotEmpty())
                .andReturn();

        JsonNode otpNode = objectMapper.readTree(sendOtpResult.getResponse().getContentAsString());
        String devOtp = otpNode.path("data").path("devOtp").asText();

        MvcResult verifyResult = mockMvc.perform(post("/api/v1/auth/student/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"9876501234\",\"otp\":\"" + devOtp + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.onboardingRequired").value(true))
                .andExpect(jsonPath("$.data.user.role").value("STUDENT"))
                .andReturn();

        String studentToken = objectMapper.readTree(verifyResult.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();

        // Student cannot access admin routes
        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        // Student completes onboarding
        String onboardingPayload = """
                {
                  "fullName": "Rohan Sharma",
                  "email": "rohan.sharma@example.com",
                  "city": "Noida",
                  "whatsappConsent": true,
                  "collegeName": "AKTU Noida",
                  "degree": "B.Tech CSE",
                  "graduationYear": 2025,
                  "currentStatus": "FRESHER",
                  "experienceYears": 0,
                  "interestedCourseId": 1,
                  "careerTrack": "Data Analyst",
                  "resumeUrl": "https://example.com/rohan-resume.pdf",
                  "resumeFileName": "rohan-resume.pdf"
                }
                """;

        mockMvc.perform(put("/api/v1/student/onboarding")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(onboardingPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.onboardingCompleted").value(true))
                .andExpect(jsonPath("$.data.fullName").value("Rohan Sharma"));

        // Enroll & apply to job
        mockMvc.perform(post("/api/v1/student/enrollments/1")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.courseId").value(1));

        mockMvc.perform(post("/api/v1/student/jobs/1/apply")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.applied").value(true));

        mockMvc.perform(get("/api/v1/student/dashboard")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.stats.enrolledCoursesCount").value(1))
                .andExpect(jsonPath("$.data.stats.jobApplicationsCount").value(1));
    }

    @Test
    void shouldEnforceStaffRoleBasedAuthentication() throws Exception {
        String counsellorToken = loginStaff("counsellor@skillcureacademy.com", "Admin@123");

        // Counsellor can access dashboard & leads
        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + counsellorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("COUNSELLOR"));

        mockMvc.perform(get("/api/v1/admin/leads")
                        .header("Authorization", "Bearer " + counsellorToken))
                .andExpect(status().isOk());

        // Counsellor cannot access staff management or placements
        mockMvc.perform(get("/api/v1/admin/staff")
                        .header("Authorization", "Bearer " + counsellorToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/admin/placements/jobs")
                        .header("Authorization", "Bearer " + counsellorToken))
                .andExpect(status().isForbidden());

        // Super Admin can create staff & manage placements
        String superAdminToken = loginStaff("superadmin@skillcureacademy.com", "Admin@123");

        mockMvc.perform(post("/api/v1/admin/staff")
                        .header("Authorization", "Bearer " + superAdminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Kiran Counsellor",
                                  "email": "kiran.staff@skillcureacademy.com",
                                  "password": "Staff@123",
                                  "role": "COUNSELLOR"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.role").value("COUNSELLOR"));

        mockMvc.perform(get("/api/v1/admin/placements/jobs")
                        .header("Authorization", "Bearer " + superAdminToken))
                .andExpect(status().isOk());
    }

    @Test
    void shouldCompleteStudentEmailOtpLoginFlow() throws Exception {
        MvcResult sendResult = mockMvc.perform(post("/api/v1/auth/student/send-email-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"student.email@example.com\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value("student.email@example.com"))
                .andExpect(jsonPath("$.data.devOtp").isNotEmpty())
                .andReturn();

        String devOtp = objectMapper.readTree(sendResult.getResponse().getContentAsString())
                .path("data").path("devOtp").asText();

        mockMvc.perform(post("/api/v1/auth/student/verify-email-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"student.email@example.com\",\"otp\":\"" + devOtp + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.onboardingRequired").value(true))
                .andExpect(jsonPath("$.data.user.email").value("student.email@example.com"))
                .andExpect(jsonPath("$.data.user.role").value("STUDENT"));
    }

    private String loginStaff(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/staff/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();
    }
}

