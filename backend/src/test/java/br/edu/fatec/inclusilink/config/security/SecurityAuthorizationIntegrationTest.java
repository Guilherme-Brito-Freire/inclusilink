package br.edu.fatec.inclusilink.config.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@ActiveProfiles("local")
class SecurityAuthorizationIntegrationTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void setup() {
        mockMvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();
    }

    @Test
    @DisplayName("GET /jobs sem autenticacao deve ser bloqueado com 401 Unauthorized")
    void getJobsWithoutToken_shouldBeUnauthorized() throws Exception {
        mockMvc.perform(get("/jobs"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("GET /notifications sem autenticacao deve ser bloqueado com 401 Unauthorized")
    void getNotificationsWithoutToken_shouldBeUnauthorized() throws Exception {
        mockMvc.perform(get("/notifications"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("GET /notifications/unread/count sem autenticacao deve ser bloqueado com 401 Unauthorized")
    void getUnreadCountWithoutToken_shouldBeUnauthorized() throws Exception {
        mockMvc.perform(get("/notifications/unread/count"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("POST /populate sem autenticacao deve ser permitido (excecao para testes)")
    void postPopulateWithoutToken_shouldBePermitted() throws Exception {
        mockMvc.perform(post("/populate"))
                .andExpect(status().isOk());
    }
}
