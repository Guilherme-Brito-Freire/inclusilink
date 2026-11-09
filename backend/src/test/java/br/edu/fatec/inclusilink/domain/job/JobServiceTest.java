package br.edu.fatec.inclusilink.domain.job;

import br.edu.fatec.inclusilink.domain.job.dto.JobRequestDto;
import br.edu.fatec.inclusilink.domain.job.dto.JobResponseDto;
import br.edu.fatec.inclusilink.entity.CompanyEntity;
import br.edu.fatec.inclusilink.entity.JobEntity;
import br.edu.fatec.inclusilink.exception.BadRequestException;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.CompanyRepository;
import br.edu.fatec.inclusilink.repository.JobRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobServiceTest {

    @Mock
    private JobRepository jobRepository;

    @Mock
    private CompanyRepository companyRepository;

    @InjectMocks
    private JobService jobService;

    private CompanyEntity company;
    private JobRequestDto validRequest;

    @BeforeEach
    void setUp() {
        company = CompanyEntity.builder()
                .id(1L)
                .name("Tech Inclusiva")
                .cnpj("87413689000109")
                .email("contato@techinclusiva.com")
                .build();

        validRequest = JobRequestDto.builder()
                .name("Desenvolvedor Front-end Júnior")
                .type("Efetivo (CLT)")
                .disabilityType("Deficiência Visual")
                .workModel("Remoto")
                .salaryRange("R$ 4.000 - R$ 5.000")
                .location("São Paulo, SP")
                .address("Avenida Paulista, 1000")
                .latitude(-23.561)
                .longitude(-46.656)
                .fullDescription("Vaga voltada para inclusão com tecnologias assistivas.")
                .startDate(LocalDate.now())
                .expirationDate(LocalDate.now().plusMonths(1))
                .companyId(1L)
                .requirements(List.of("React", "TypeScript", "Acessibilidade Web"))
                .benefits(List.of("VR", "Plano de Saúde"))
                .accessibilityBadges(List.of("Leitor de Tela", "Home Office"))
                .build();
    }

    @Test
    @DisplayName("Deve criar vaga com sucesso")
    void shouldCreateJobSuccessfully() {
        when(companyRepository.findById(1L)).thenReturn(Optional.of(company));
        when(jobRepository.save(any(JobEntity.class))).thenAnswer(inv -> {
            JobEntity entity = inv.getArgument(0);
            entity.setId(10L);
            return entity;
        });

        JobResponseDto response = jobService.create(validRequest);

        assertNotNull(response);
        assertEquals(10L, response.getId());
        assertEquals("Desenvolvedor Front-end Júnior", response.getName());
        assertEquals("Tech Inclusiva", response.getCompanyName());
        assertEquals("Remoto", response.getWorkModel());
        assertEquals(3, response.getRequirements().size());
        verify(jobRepository, times(1)).save(any(JobEntity.class));
    }

    @Test
    @DisplayName("Deve lançar NotFoundException se empresa não existir")
    void shouldThrowWhenCompanyNotFound() {
        when(companyRepository.findById(99L)).thenReturn(Optional.empty());
        validRequest.setCompanyId(99L);

        assertThrows(NotFoundException.class, () -> jobService.create(validRequest));
        verify(jobRepository, never()).save(any(JobEntity.class));
    }

    @Test
    @DisplayName("Deve lançar BadRequestException se data de expiração for anterior à data de início")
    void shouldThrowWhenExpirationBeforeStart() {
        when(companyRepository.findById(1L)).thenReturn(Optional.of(company));
        validRequest.setStartDate(LocalDate.now().plusDays(10));
        validRequest.setExpirationDate(LocalDate.now().plusDays(2));

        assertThrows(BadRequestException.class, () -> jobService.create(validRequest));
        verify(jobRepository, never()).save(any(JobEntity.class));
    }

    @Test
    @DisplayName("Deve buscar vaga por ID")
    void shouldFindJobById() {
        JobEntity entity = JobEntity.builder()
                .id(5L)
                .name("Analista de Suporte")
                .company(company)
                .build();
        when(jobRepository.findById(5L)).thenReturn(Optional.of(entity));

        JobResponseDto response = jobService.findById(5L);

        assertNotNull(response);
        assertEquals(5L, response.getId());
        assertEquals("Analista de Suporte", response.getName());
    }
}
