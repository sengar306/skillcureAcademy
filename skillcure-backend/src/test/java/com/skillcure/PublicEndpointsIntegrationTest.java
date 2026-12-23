package com.skillcure;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PublicEndpointsIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldListPublishedCoursesAndCourseDetail() throws Exception {
        mockMvc.perform(get("/api/v1/public/courses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].slug").value("data-analytics"));

        mockMvc.perform(get("/api/v1/public/courses/data-analytics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Data Analytics (with Gen AI)"))
                .andExpect(jsonPath("$.data.modules").isArray());
    }

    @Test
    void shouldListUpcomingBatchesFaqsAndPlacements() throws Exception {
        mockMvc.perform(get("/api/v1/public/batches/upcoming"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());

        mockMvc.perform(get("/api/v1/public/faqs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());

        mockMvc.perform(get("/api/v1/public/placements"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.partners").isArray())
                .andExpect(jsonPath("$.data.hiringDrives").isArray())
                .andExpect(jsonPath("$.data.testimonials").isArray());
    }

    @Test
    void shouldCaptureEnquiryAndDetectDuplicatePhone() throws Exception {
        String payload = """
                {
                  "fullName": "Karan Mehta",
                  "phone": "+91 9876543210",
                  "email": "karan@example.com",
                  "courseSlug": "data-analytics",
                  "sourceCode": "WEBSITE_GENERAL",
                  "consentStatus": true
                }
                """;

        mockMvc.perform(post("/api/v1/public/enquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("NEW"))
                .andExpect(jsonPath("$.data.duplicateSubmission").value(false));

        mockMvc.perform(post("/api/v1/public/enquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("DUPLICATE"))
                .andExpect(jsonPath("$.data.duplicateSubmission").value(true));
    }

    @Test
    void shouldCaptureContactRequest() throws Exception {
        String payload = """
                {
                  "fullName": "Priya Nair",
                  "phone": "+91 9811122233",
                  "email": "priya@example.com",
                  "centrePreference": "Noida Sector 62",
                  "subject": "Weekend Batch Timing",
                  "message": "I would like to visit the Noida centre this Saturday for counselling.",
                  "consentStatus": true
                }
                """;

        mockMvc.perform(post("/api/v1/public/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));
    }
}

