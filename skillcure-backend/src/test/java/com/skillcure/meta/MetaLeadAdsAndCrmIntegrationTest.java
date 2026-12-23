package com.skillcure.meta;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MetaLeadAdsAndCrmIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private MetaGraphClient graphClient;

    @Test
    void shouldVerifyWebhookAndEnforceSignatureAndProcessLeadWithDeduplication() throws Exception {
        // 1. GET webhook verification: invalid token -> 403
        mockMvc.perform(get("/api/v1/webhooks/meta")
                        .param("hub.mode", "subscribe")
                        .param("hub.verify_token", "wrong-token")
                        .param("hub.challenge", "challenge_12345"))
                .andExpect(status().isForbidden());

        // 2. GET webhook verification: valid token -> 200 with challenge
        mockMvc.perform(get("/api/v1/webhooks/meta")
                        .param("hub.mode", "subscribe")
                        .param("hub.verify_token", "test-meta-verify-token")
                        .param("hub.challenge", "challenge_12345"))
                .andExpect(status().isOk())
                .andExpect(content().string("challenge_12345"));

        String webhookPayload = """
                {
                  "object": "page",
                  "entry": [
                    {
                      "id": "1234567890",
                      "time": 1734880000,
                      "changes": [
                        {
                          "field": "leadgen",
                          "value": {
                            "leadgen_id": "meta_lead_990011",
                            "page_id": "1234567890",
                            "form_id": "form_da_01",
                            "adgroup_id": "adset_77",
                            "ad_id": "ad_88"
                          }
                        }
                      ]
                    }
                  ]
                }
                """;

        // 3. POST webhook with invalid signature -> 403
        mockMvc.perform(post("/api/v1/webhooks/meta")
                        .header("X-Hub-Signature-256", "sha256=deadbeef")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(webhookPayload))
                .andExpect(status().isForbidden());

        // 4. Mock Meta Graph API response for leadgen_id
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer mockGraph = MockRestServiceServer.bindTo(builder).build();
        graphClient.setRestClient(builder.build());

        String graphResponse = """
                {
                  "id": "meta_lead_990011",
                  "created_time": "2026-12-22T10:15:30+0000",
                  "form_id": "form_da_01",
                  "campaign_id": "camp_2026_da",
                  "campaign_name": "Noida Data Analytics Lead Ads",
                  "adset_id": "adset_77",
                  "ad_id": "ad_88",
                  "platform": "ig",
                  "field_data": [
                    { "name": "full_name", "values": ["Aditi Verma"] },
                    { "name": "phone_number", "values": ["+919988776655"] },
                    { "name": "email", "values": ["aditi.meta@example.com"] },
                    { "name": "course_interested", "values": ["Data Analytics"] }
                  ]
                }
                """;

        mockGraph.expect(requestTo(containsString("/v21.0/meta_lead_990011")))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess(graphResponse, MediaType.APPLICATION_JSON));

        String validSig = "sha256=" + MetaSignatureVerifier.computeHmacSha256Hex(
                webhookPayload.getBytes(StandardCharsets.UTF_8),
                "test-meta-app-secret-key"
        );

        MvcResult postRes = mockMvc.perform(post("/api/v1/webhooks/meta")
                        .header("X-Hub-Signature-256", validSig)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(webhookPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.createdLeads").value(1))
                .andExpect(jsonPath("$.data.duplicateLeads").value(0))
                .andReturn();

        mockGraph.verify();

        long createdLeadId = objectMapper.readTree(postRes.getResponse().getContentAsString())
                .path("data").path("createdLeadIds").get(0).asLong();

        // 5. Duplicate delivery of same meta_lead_id -> duplicateLeads=1, createdLeads=0
        mockMvc.perform(post("/api/v1/webhooks/meta")
                        .header("X-Hub-Signature-256", validSig)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(webhookPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.createdLeads").value(0))
                .andExpect(jsonPath("$.data.duplicateLeads").value(1));

        // 6. Verify Admin sees full lead details, masked Meta token (never full secret), and analytics
        String adminToken = loginStaff("admin@skillcureacademy.com", "Admin@123", true);

        mockMvc.perform(get("/api/v1/admin/meta/settings")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessTokenConfigured").value(true))
                .andExpect(jsonPath("$.data.maskedAccessToken").value(not("test-meta-access-token")));

        mockMvc.perform(get("/api/v1/admin/crm/leads/" + createdLeadId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.lead.metaLeadId").value("meta_lead_990011"))
                .andExpect(jsonPath("$.data.lead.platform").value("INSTAGRAM"))
                .andExpect(jsonPath("$.data.lead.campaignName").value("Noida Data Analytics Lead Ads"));
    }

    @Test
    void shouldEnforceCrmRolePermissionsFollowUpsNotesAndAuditLogs() throws Exception {
        // Unauthenticated requests blocked
        mockMvc.perform(get("/api/v1/admin/crm/leads")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/admin/meta/settings")).andExpect(status().isUnauthorized());

        String adminToken = loginStaff("admin@skillcureacademy.com", "Admin@123", false);
        String managerToken = loginStaff("manager@skillcureacademy.com", "Admin@123", false);
        String counsellorToken = loginStaff("counsellor@skillcureacademy.com", "Admin@123", false);

        // Create second counsellor who should NOT see leads assigned to Riya Counsellor
        MvcResult secondStaffRes = mockMvc.perform(post("/api/v1/admin/staff")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Nikhil Counsellor",
                                  "email": "nikhil.counsellor@skillcureacademy.com",
                                  "password": "Staff@123",
                                  "role": "COUNSELLOR"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        long nikhilId = objectMapper.readTree(secondStaffRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();
        String nikhilToken = loginStaff("nikhil.counsellor@skillcureacademy.com", "Staff@123", false);

        // Manager creates manual lead assigned to Nikhil
        MvcResult leadRes = mockMvc.perform(post("/api/v1/admin/crm/leads")
                        .header("Authorization", "Bearer " + managerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Saurabh Gupta",
                                  "phone": "+919111222333",
                                  "email": "saurabh@example.com",
                                  "platform": "FACEBOOK",
                                  "campaignName": "Noida_FICO_Campaign",
                                  "assignedToUserId": %d
                                }
                                """.formatted(nikhilId)))
                .andExpect(status().isCreated())
                .andReturn();
        long leadId = objectMapper.readTree(leadRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // Counsellor Riya cannot access Nikhil's lead -> 403
        mockMvc.perform(get("/api/v1/admin/crm/leads/" + leadId)
                        .header("Authorization", "Bearer " + counsellorToken))
                .andExpect(status().isForbidden());

        // Counsellor & Manager cannot access Meta integration settings -> 403
        mockMvc.perform(get("/api/v1/admin/meta/settings")
                        .header("Authorization", "Bearer " + counsellorToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/admin/meta/settings")
                        .header("Authorization", "Bearer " + managerToken))
                .andExpect(status().isForbidden());

        // Nikhil updates status, adds note, and schedules follow-up
        mockMvc.perform(patch("/api/v1/admin/crm/leads/" + leadId)
                        .header("Authorization", "Bearer " + nikhilToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"INTERESTED\",\"remarks\":\"Wants weekend demo\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("INTERESTED"));

        mockMvc.perform(post("/api/v1/admin/crm/leads/" + leadId + "/notes")
                        .header("Authorization", "Bearer " + nikhilToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"note\":\"Called and shared curriculum PDF\",\"isInternal\":true}"))
                .andExpect(status().isCreated());

        MvcResult fuRes = mockMvc.perform(post("/api/v1/admin/crm/leads/" + leadId + "/follow-ups")
                        .header("Authorization", "Bearer " + nikhilToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"scheduledAt\":\"2027-01-10T10:00:00Z\",\"notes\":\"Confirm batch slot\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        long fuId = objectMapper.readTree(fuRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(patch("/api/v1/admin/crm/follow-ups/" + fuId)
                        .header("Authorization", "Bearer " + nikhilToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"COMPLETED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("COMPLETED"));

        // Verify lead details includes notes, follow-ups, and audit logs
        mockMvc.perform(get("/api/v1/admin/crm/leads/" + leadId)
                        .header("Authorization", "Bearer " + nikhilToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.notes[0].note").value("Called and shared curriculum PDF"))
                .andExpect(jsonPath("$.data.followUps[0].status").value("COMPLETED"))
                .andExpect(jsonPath("$.data.auditLogs").isArray());

        // Analytics & CSV export for Admin
        mockMvc.perform(get("/api/v1/admin/crm/analytics")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalLeads").isNumber())
                .andExpect(jsonPath("$.data.leadsByDate").isArray());

        MvcResult csvRes = mockMvc.perform(get("/api/v1/admin/crm/leads/export")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", containsString("text/csv")))
                .andReturn();
        assertThat(csvRes.getResponse().getContentAsString()).contains("Saurabh Gupta");

        // Forgot & reset password flow for staff
        MvcResult forgotRes = mockMvc.perform(post("/api/v1/auth/staff/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"nikhil.counsellor@skillcureacademy.com\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.devResetCode").isNotEmpty())
                .andReturn();
        String code = objectMapper.readTree(forgotRes.getResponse().getContentAsString())
                .path("data").path("devResetCode").asText();

        mockMvc.perform(post("/api/v1/auth/staff/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "nikhil.counsellor@skillcureacademy.com",
                                  "resetCode": "%s",
                                  "newPassword": "NewStaffPassword123!"
                                }
                                """.formatted(code)))
                .andExpect(status().isOk());

        String newToken = loginStaff("nikhil.counsellor@skillcureacademy.com", "NewStaffPassword123!", true);
        assertThat(newToken).isNotBlank();
    }

    @Test
    void shouldAcceptSimpleMetaPushLeadWithApiKeyAndDeduplicate() throws Exception {
        String payload = """
                {
                  "fullName": "Priya Nair",
                  "phone": "9811223344",
                  "email": "priya.nair@example.com",
                  "courseInterest": "Data Analytics",
                  "campaignName": "Pabbly Meta Push",
                  "platform": "INSTAGRAM",
                  "metaLeadId": "push_lead_1001"
                }
                """;

        // Wrong API key -> 403
        mockMvc.perform(post("/api/v1/webhooks/meta/push")
                        .header("X-API-Key", "wrong-key")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isForbidden());

        // Valid API key -> 201 Created
        mockMvc.perform(post("/api/v1/webhooks/meta/push")
                        .header("X-API-Key", "test-meta-push-key")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.metaLeadId").value("push_lead_1001"))
                .andExpect(jsonPath("$.data.platform").value("INSTAGRAM"))
                .andExpect(jsonPath("$.data.duplicate").value(false))
                .andExpect(jsonPath("$.data.leadId").isNumber());

        // Duplicate push -> 200 OK with duplicate=true
        mockMvc.perform(post("/api/v1/webhooks/meta/push")
                        .header("X-API-Key", "test-meta-push-key")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.duplicate").value(true));
    }

    private String loginStaff(String email, String password, boolean rememberMe) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/staff/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"%s","rememberMe":%s}
                                """.formatted(email, password, rememberMe)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.path("data").path("accessToken").asText();
    }
}
