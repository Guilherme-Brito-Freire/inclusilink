package br.edu.fatec.inclusilink.dev;

import br.edu.fatec.inclusilink.dev.dto.DevDatabaseResponseDto;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("local")
class DevDatabaseIntegrationTest {

    @Autowired
    private DevDatabaseService devDatabaseService;

    @Test
    @DisplayName("Teste integrado: deve popular o banco PostgreSQL real e depois limpar")
    void shouldPopulateAndClearRealDatabase() {
        // Executa populate no PostgreSQL real
        DevDatabaseResponseDto popResponse = devDatabaseService.populateDatabase();

        assertNotNull(popResponse);
        assertEquals("SUCCESS", popResponse.getStatus());
        assertNotNull(popResponse.getAdminUser());
        assertEquals("admin@inclusilink.com", popResponse.getAdminUser().getEmail());
        assertEquals("AdminPassword123!", popResponse.getAdminUser().getPassword());

        assertNotNull(popResponse.getCandidateUser());
        assertEquals("gabriel.silva@exemplo.com", popResponse.getCandidateUser().getEmail());
        assertEquals("Candidato123!", popResponse.getCandidateUser().getPassword());

        assertNotNull(popResponse.getCompanyUser());
        assertEquals("recrutador@inovatech.com.br", popResponse.getCompanyUser().getEmail());
        assertEquals("Empresa123!", popResponse.getCompanyUser().getPassword());

        assertNotNull(popResponse.getStats());
        assertTrue((Long) popResponse.getStats().get("jobsCount") >= 6);
        assertTrue((Long) popResponse.getStats().get("postsCount") >= 2);
        assertTrue((Long) popResponse.getStats().get("commentsCount") >= 3);
        assertTrue((Long) popResponse.getStats().get("applicationsCount") >= 2);
        assertTrue((Long) popResponse.getStats().get("notificationsCount") >= 4);
        assertTrue((Long) popResponse.getStats().get("chatsCount") >= 1);
        assertTrue((Long) popResponse.getStats().get("messagesCount") >= 2);

        // Executa clear e garante que admin permaneceu
        DevDatabaseResponseDto clearResponse = devDatabaseService.clearDatabase();
        assertNotNull(clearResponse);
        assertEquals("SUCCESS", clearResponse.getStatus());
        assertEquals("admin@inclusilink.com", clearResponse.getAdminUser().getEmail());
        assertEquals(1L, clearResponse.getStats().get("usersCount"));
        assertEquals(0L, clearResponse.getStats().get("jobsCount"));
        assertEquals(0L, clearResponse.getStats().get("postsCount"));

        // Popula novamente para deixar o banco pronto com dados para o usuário usar!
        DevDatabaseResponseDto finalPopResponse = devDatabaseService.populateDatabase();
        assertEquals("SUCCESS", finalPopResponse.getStatus());
    }
}
