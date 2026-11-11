package br.edu.fatec.inclusilink.domain.jobapplication;

import br.edu.fatec.inclusilink.domain.jobapplication.dto.JobApplicationRequestDto;
import br.edu.fatec.inclusilink.domain.jobapplication.dto.JobApplicationResponseDto;
import br.edu.fatec.inclusilink.domain.jobapplication.dto.JobApplicationStatusUpdateDto;
import br.edu.fatec.inclusilink.entity.CompanyEntity;
import br.edu.fatec.inclusilink.entity.JobApplicationEntity;
import br.edu.fatec.inclusilink.entity.JobEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.enums.RoleName;
import br.edu.fatec.inclusilink.exception.BadRequestException;
import br.edu.fatec.inclusilink.exception.ConflictException;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.CompanyRepository;
import br.edu.fatec.inclusilink.repository.JobApplicationRepository;
import br.edu.fatec.inclusilink.repository.JobRepository;
import br.edu.fatec.inclusilink.repository.NotificationRepository;
import br.edu.fatec.inclusilink.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobApplicationServiceTest {

    @Mock
    private JobApplicationRepository jobApplicationRepository;

    @Mock
    private JobRepository jobRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private CompanyRepository companyRepository;

    @Mock
    private NotificationRepository notificationRepository;

    @InjectMocks
    private JobApplicationService jobApplicationService;

    private UserEntity candidate;
    private CompanyEntity company;
    private JobEntity job;
    private JobApplicationEntity application;

    @BeforeEach
    void setUp() {
        company = CompanyEntity.builder()
                .id(1L)
                .name("Tech Corp")
                .email("contato@techcorp.com")
                .cnpj("12.345.678/0001-90")
                .build();

        candidate = UserEntity.builder()
                .id(10L)
                .username("joaosilva")
                .email("joao@email.com")
                .role(RoleName.ROLE_CUSTOMER)
                .cv("Desenvolvedor Java júnior")
                .build();

        job = JobEntity.builder()
                .id(100L)
                .name("Desenvolvedor Back-end")
                .type("Remoto")
                .disabilityType("Qualquer")
                .location("São Paulo")
                .company(company)
                .expirationDate(LocalDate.now().plusDays(30))
                .build();

        application = JobApplicationEntity.builder()
                .id(500L)
                .job(job)
                .candidate(candidate)
                .status("PENDING")
                .appliedAt(LocalDateTime.now())
                .build();
    }

    @Test
    @DisplayName("Deve criar candidatura com sucesso informando candidateId")
    void shouldCreateApplicationSuccessfullyWithCandidateId() {
        JobApplicationRequestDto request = JobApplicationRequestDto.builder()
                .jobId(100L)
                .candidateId(10L)
                .build();

        when(userRepository.findById(10L)).thenReturn(Optional.of(candidate));
        when(jobRepository.findById(100L)).thenReturn(Optional.of(job));
        when(jobApplicationRepository.existsByJobIdAndCandidateId(100L, 10L)).thenReturn(false);
        when(jobApplicationRepository.save(any(JobApplicationEntity.class))).thenReturn(application);

        JobApplicationResponseDto response = jobApplicationService.create(request, null);

        assertNotNull(response);
        assertEquals(500L, response.getId());
        assertEquals("Desenvolvedor Back-end", response.getJobTitle());
        assertEquals("joaosilva", response.getCandidateName());
        assertEquals("PENDING", response.getStatus());
        assertEquals("Tech Corp", response.getCompanyName());
    }

    @Test
    @DisplayName("Deve criar candidatura com sucesso via e-mail autenticado")
    void shouldCreateApplicationSuccessfullyWithAuthenticatedEmail() {
        JobApplicationRequestDto request = JobApplicationRequestDto.builder()
                .jobId(100L)
                .build();

        when(userRepository.findByEmail("joao@email.com")).thenReturn(Optional.of(candidate));
        when(jobRepository.findById(100L)).thenReturn(Optional.of(job));
        when(jobApplicationRepository.existsByJobIdAndCandidateId(100L, 10L)).thenReturn(false);
        when(jobApplicationRepository.save(any(JobApplicationEntity.class))).thenReturn(application);

        JobApplicationResponseDto response = jobApplicationService.create(request, "joao@email.com");

        assertNotNull(response);
        assertEquals(500L, response.getId());
        verify(jobApplicationRepository).save(any(JobApplicationEntity.class));
    }

    @Test
    @DisplayName("Deve lançar ConflictException quando o candidato já se inscreveu na vaga")
    void shouldThrowConflictExceptionWhenAlreadyApplied() {
        JobApplicationRequestDto request = JobApplicationRequestDto.builder()
                .jobId(100L)
                .candidateId(10L)
                .build();

        when(userRepository.findById(10L)).thenReturn(Optional.of(candidate));
        when(jobRepository.findById(100L)).thenReturn(Optional.of(job));
        when(jobApplicationRepository.existsByJobIdAndCandidateId(100L, 10L)).thenReturn(true);

        assertThrows(ConflictException.class, () -> jobApplicationService.create(request, null));
        verify(jobApplicationRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve lançar BadRequestException quando a vaga estiver expirada")
    void shouldThrowBadRequestExceptionWhenJobIsExpired() {
        job.setExpirationDate(LocalDate.now().minusDays(1));

        JobApplicationRequestDto request = JobApplicationRequestDto.builder()
                .jobId(100L)
                .candidateId(10L)
                .build();

        when(userRepository.findById(10L)).thenReturn(Optional.of(candidate));
        when(jobRepository.findById(100L)).thenReturn(Optional.of(job));
        when(jobApplicationRepository.existsByJobIdAndCandidateId(100L, 10L)).thenReturn(false);

        assertThrows(BadRequestException.class, () -> jobApplicationService.create(request, null));
        verify(jobApplicationRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve lançar NotFoundException quando a vaga não existe")
    void shouldThrowNotFoundExceptionWhenJobDoesNotExist() {
        JobApplicationRequestDto request = JobApplicationRequestDto.builder()
                .jobId(999L)
                .candidateId(10L)
                .build();

        when(userRepository.findById(10L)).thenReturn(Optional.of(candidate));
        when(jobRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> jobApplicationService.create(request, null));
    }

    @Test
    @DisplayName("Deve atualizar status da candidatura com sucesso")
    void shouldUpdateStatusSuccessfully() {
        JobApplicationStatusUpdateDto statusDto = JobApplicationStatusUpdateDto.builder()
                .status("APPROVED")
                .build();

        when(jobApplicationRepository.findById(500L)).thenReturn(Optional.of(application));
        when(jobApplicationRepository.save(any(JobApplicationEntity.class))).thenAnswer(i -> i.getArgument(0));

        JobApplicationResponseDto response = jobApplicationService.updateStatus(500L, statusDto);

        assertNotNull(response);
        assertEquals("APPROVED", response.getStatus());
    }

    @Test
    @DisplayName("Deve listar candidaturas por candidato")
    void shouldFindByCandidateId() {
        when(userRepository.existsById(10L)).thenReturn(true);
        when(jobApplicationRepository.findByCandidateIdOrderByAppliedAtDesc(10L)).thenReturn(List.of(application));

        List<JobApplicationResponseDto> list = jobApplicationService.findByCandidateId(10L);

        assertEquals(1, list.size());
        assertEquals(500L, list.get(0).getId());
    }

    @Test
    @DisplayName("Deve excluir candidatura com sucesso")
    void shouldDeleteApplication() {
        when(jobApplicationRepository.findById(500L)).thenReturn(Optional.of(application));
        doNothing().when(jobApplicationRepository).delete(application);

        assertDoesNotThrow(() -> jobApplicationService.delete(500L));
        verify(jobApplicationRepository).delete(application);
    }
}
