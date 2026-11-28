package com.skillbridge;

import com.skillbridge.repository.StudentRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:skillbridge_local_test;MODE=MySQL;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
@ActiveProfiles("local")
class LocalProfileIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private StudentRepository studentRepository;

    private String registeredEmail;

    @AfterEach
    void cleanUp() {
        if (registeredEmail != null) {
            studentRepository.findByEmailIgnoreCase(registeredEmail).ifPresent(studentRepository::delete);
        }
    }

    @Test
    void localDatabaseStartsAndSupportsRegistration() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));

        registeredEmail = "local-profile-" + UUID.randomUUID() + "@example.test";
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Local Profile Student",
                                  "email": "%s",
                                  "password": "TestPassword-123!",
                                  "collegeName": "Test University",
                                  "department": "Computer Science",
                                  "yearOfStudy": 2
                                }
                                """.formatted(registeredEmail)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value(registeredEmail));
    }

    @Test
    void localProfileAllowsRegistrationFromPrivateLanFrontendOrigin() throws Exception {
        String origin = "http://172.17.26.142:5173";
        mockMvc.perform(post("/api/auth/register")
                        .header("Origin", origin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(header().string("Access-Control-Allow-Origin", origin));
    }
}
