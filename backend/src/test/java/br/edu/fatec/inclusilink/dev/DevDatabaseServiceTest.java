package br.edu.fatec.inclusilink.dev;

import br.edu.fatec.inclusilink.dev.dto.DevDatabaseResponseDto;
import br.edu.fatec.inclusilink.entity.CompanyEntity;
import br.edu.fatec.inclusilink.entity.JobEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.enums.RoleName;
import br.edu.fatec.inclusilink.repository.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DevDatabaseServiceTest {

    @Mock
    private EntityManager entityManager;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private UserRepository userRepository;

    @Mock
    private CompanyRepository companyRepository;

    @Mock
    private JobRepository jobRepository;

    @Mock
    private JobApplicationRepository jobApplicationRepository;

    @Mock
    private PostRepository postRepository;

    @Mock
    private CommentRepository commentRepository;

    @Mock
    private FeedRepository feedRepository;

    @Mock
    private ChatRepository chatRepository;

    @Mock
    private MessageRepository messageRepository;

    @Mock
    private NotificationRepository notificationRepository;

    @Mock
    private Query nativeQuery;

    @InjectMocks
    private DevDatabaseService devDatabaseService;

    @BeforeEach
    void setUp() {
        lenient().when(passwordEncoder.encode(anyString())).thenReturn("hashed_password");
        lenient().when(entityManager.createNativeQuery(anyString())).thenReturn(nativeQuery);
        lenient().when(nativeQuery.executeUpdate()).thenReturn(1);
    }

    @Test
    @DisplayName("Deve limpar o banco e recriar o usuário administrador")
    void shouldClearDatabaseAndCreateAdmin() {
        UserEntity admin = UserEntity.builder()
                .id(1L)
                .username("Admin InclusiLink")
                .email(DevDatabaseService.ADMIN_EMAIL)
                .role(RoleName.ROLE_ADMINISTRATOR)
                .build();
        when(userRepository.save(any(UserEntity.class))).thenReturn(admin);
        when(userRepository.count()).thenReturn(1L);

        DevDatabaseResponseDto response = devDatabaseService.clearDatabase();

        assertNotNull(response);
        assertEquals("SUCCESS", response.getStatus());
        assertNotNull(response.getAdminUser());
        assertEquals(DevDatabaseService.ADMIN_EMAIL, response.getAdminUser().getEmail());
        assertEquals(DevDatabaseService.ADMIN_PASSWORD, response.getAdminUser().getPassword());
        verify(userRepository, atLeastOnce()).save(any(UserEntity.class));
    }

    @Test
    @DisplayName("Deve popular o banco com todos os mocks e retornar credenciais")
    void shouldPopulateDatabaseWithMocks() {
        UserEntity dummyUser = UserEntity.builder()
                .id(2L)
                .username("Gabriel Silva")
                .email("gabriel.silva@exemplo.com")
                .role(RoleName.ROLE_CUSTOMER)
                .build();
        when(userRepository.save(any(UserEntity.class))).thenReturn(dummyUser);

        CompanyEntity dummyCompany = CompanyEntity.builder()
                .id(1L)
                .name("InovaTech")
                .cnpj("10123456000100")
                .build();
        when(companyRepository.save(any(CompanyEntity.class))).thenReturn(dummyCompany);

        JobEntity dummyJob = JobEntity.builder()
                .id(1L)
                .name("Vaga")
                .company(dummyCompany)
                .build();
        when(jobRepository.save(any(JobEntity.class))).thenReturn(dummyJob);

        DevDatabaseResponseDto response = devDatabaseService.populateDatabase();

        assertNotNull(response);
        assertEquals("SUCCESS", response.getStatus());
        assertNotNull(response.getAdminUser());
        assertNotNull(response.getCandidateUser());
        assertNotNull(response.getCompanyUser());
        assertEquals(DevDatabaseService.ADMIN_EMAIL, response.getAdminUser().getEmail());
        assertEquals(DevDatabaseService.CANDIDATE_EMAIL, response.getCandidateUser().getEmail());
        assertEquals(DevDatabaseService.COMPANY_EMAIL, response.getCompanyUser().getEmail());
        assertNotNull(response.getStats());
    }
}
