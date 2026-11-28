package com.skillbridge.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillbridge.repository.StudentRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String registeredEmail;

    @AfterEach
    void cleanUp() {
        if (registeredEmail != null) {
            studentRepository.findByEmailIgnoreCase(registeredEmail).ifPresent(studentRepository::delete);
        }
    }

    @Test
    void healthEndpointReportsHealthyDatabase() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void registrationLoginAndJwtProfileRequestUseFrontendContract() throws Exception {
        registeredEmail = "auth-flow-" + UUID.randomUUID() + "@example.test";
        String password = "TestPassword-123!";
        String registrationBody = objectMapper.writeValueAsString(Map.of(
                "fullName", "Integration Student",
                "email", registeredEmail,
                "password", password,
                "collegeName", "Test University",
                "department", "Computer Science",
                "yearOfStudy", 2,
                "bio", "Testing the auth API"
        ));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registrationBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value(registeredEmail))
                .andExpect(jsonPath("$.data.password").doesNotExist());

        var savedStudent = studentRepository.findByEmailIgnoreCase(registeredEmail).orElseThrow();
        assertNotNull(savedStudent.getId());
        assertEquals("Integration Student", savedStudent.getFullName());
        assertEquals("Test University", savedStudent.getCollegeName());
        assertEquals("Computer Science", savedStudent.getDepartment());
        assertEquals(2, savedStudent.getYearOfStudy());
        assertEquals("Testing the auth API", savedStudent.getBio());
        assertTrue(passwordEncoder.matches(password, savedStudent.getPassword()));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registrationBody))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Email is already registered: " + registeredEmail));

        String loginBody = objectMapper.writeValueAsString(Map.of(
                "email", registeredEmail,
                "password", password
        ));
        var loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.tokenType").value("Bearer"))
                .andReturn();

        JsonNode loginResponse = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String accessToken = loginResponse.path("data").path("accessToken").asText();
        assertFalse(accessToken.isBlank());

        mockMvc.perform(get("/api/students/me")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value(registeredEmail));

        mockMvc.perform(get("/api/students/profile")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value(registeredEmail));

        mockMvc.perform(get("/api/students?page=0&size=20")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content").isArray());

        String updatedProfileBody = objectMapper.writeValueAsString(Map.of(
                "fullName", "Updated Integration Student",
                "collegeName", "Updated University",
                "department", "Software Engineering",
                "yearOfStudy", 3,
                "bio", "Updated profile"
        ));
        mockMvc.perform(put("/api/students/profile")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updatedProfileBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fullName").value("Updated Integration Student"))
                .andExpect(jsonPath("$.data.yearOfStudy").value(3));

        for (String endpoint : List.of(
                "/api/requests/sent?page=0&size=5",
                "/api/requests/received?page=0&size=5",
                "/api/notifications/unread",
                "/api/connections?page=0&size=5"
        )) {
            mockMvc.perform(get(endpoint).header("Authorization", "Bearer " + accessToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success").value(true));
        }
    }

    @Test
    void registrationRejectsMissingRequiredFields() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.data.fullName").exists())
                .andExpect(jsonPath("$.data.email").exists())
                .andExpect(jsonPath("$.data.password").exists())
                .andExpect(jsonPath("$.data.collegeName").exists())
                .andExpect(jsonPath("$.data.department").exists())
                .andExpect(jsonPath("$.data.yearOfStudy").exists());
    }
}
