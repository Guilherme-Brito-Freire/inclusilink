package br.edu.fatec.inclusilink.domain.jobapplication;

import br.edu.fatec.inclusilink.domain.jobapplication.dto.JobApplicationRequestDto;
import br.edu.fatec.inclusilink.domain.jobapplication.dto.JobApplicationResponseDto;
import br.edu.fatec.inclusilink.domain.jobapplication.dto.JobApplicationStatusUpdateDto;
import br.edu.fatec.inclusilink.entity.JobApplicationEntity;
import br.edu.fatec.inclusilink.entity.JobEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.exception.BadRequestException;
import br.edu.fatec.inclusilink.exception.ConflictException;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.exception.UnauthorizedException;
import br.edu.fatec.inclusilink.entity.NotificationEntity;
import br.edu.fatec.inclusilink.repository.CompanyRepository;
import br.edu.fatec.inclusilink.repository.JobApplicationRepository;
import br.edu.fatec.inclusilink.repository.JobRepository;
import br.edu.fatec.inclusilink.repository.NotificationRepository;
import br.edu.fatec.inclusilink.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Service
@RequiredArgsConstructor
public class JobApplicationService {

    private final JobApplicationRepository jobApplicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final NotificationRepository notificationRepository;

    @Transactional
    public JobApplicationResponseDto create(JobApplicationRequestDto request, String authenticatedEmail) {
        UserEntity candidate = resolveCandidate(request.getCandidateId(), authenticatedEmail);

        JobEntity job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new NotFoundException("Vaga", request.getJobId()));

        if (jobApplicationRepository.existsByJobIdAndCandidateId(job.getId(), candidate.getId())) {
            throw new ConflictException("Candidato já se inscreveu para esta vaga");
        }

        if (job.getExpirationDate() != null && job.getExpirationDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("O prazo de inscrições para esta vaga já expirou");
        }

        String initialStatus = (request.getStatus() != null && !request.getStatus().isBlank())
                ? request.getStatus().trim().toUpperCase()
                : "PENDING";

        JobApplicationEntity application = JobApplicationEntity.builder()
                .job(job)
                .candidate(candidate)
                .status(initialStatus)
                .appliedAt(LocalDateTime.now(ZoneOffset.UTC))
                .build();

        JobApplicationEntity saved = jobApplicationRepository.save(application);

        // Notifica o candidato sobre a inscrição realizada
        if (notificationRepository != null) {
            try {
                notificationRepository.save(NotificationEntity.builder()
                        .userId(candidate.getId())
                        .title("Candidatura enviada com sucesso!")
                        .message("Você se candidatou para a vaga '" + job.getName() + "'. Acompanhe seu status pelo painel.")
                        .category("Candidatura")
                        .iconType("work")
                        .isUnread(true)
                        .createdAt(LocalDateTime.now(ZoneOffset.UTC))
                        .build());
            } catch (Exception ignored) {
            }
        }

        return toResponseDto(saved);
    }

    @Transactional(readOnly = true)
    public List<JobApplicationResponseDto> findAll() {
        return jobApplicationRepository.findAllByOrderByAppliedAtDesc().stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public JobApplicationResponseDto findById(Long id) {
        JobApplicationEntity application = findEntityById(id);
        return toResponseDto(application);
    }

    @Transactional(readOnly = true)
    public List<JobApplicationResponseDto> findByJobId(Long jobId) {
        if (!jobRepository.existsById(jobId)) {
            throw new NotFoundException("Vaga", jobId);
        }
        return jobApplicationRepository.findByJobIdOrderByAppliedAtDesc(jobId).stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<JobApplicationResponseDto> findByCandidateId(Long candidateId) {
        if (!userRepository.existsById(candidateId)) {
            throw new NotFoundException("Usuário", candidateId);
        }
        return jobApplicationRepository.findByCandidateIdOrderByAppliedAtDesc(candidateId).stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<JobApplicationResponseDto> findMyApplications(String authenticatedEmail) {
        if (authenticatedEmail == null || authenticatedEmail.isBlank()) {
            throw new UnauthorizedException("Usuário não autenticado");
        }

        UserEntity candidate = userRepository.findByEmail(authenticatedEmail)
                .orElseThrow(() -> new NotFoundException("Usuário autenticado não encontrado"));

        return jobApplicationRepository.findByCandidateIdOrderByAppliedAtDesc(candidate.getId()).stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<JobApplicationResponseDto> findByCompanyId(Long companyId) {
        if (!companyRepository.existsById(companyId)) {
            throw new NotFoundException("Empresa", companyId);
        }
        return jobApplicationRepository.findByJobCompanyIdOrderByAppliedAtDesc(companyId).stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional
    public JobApplicationResponseDto updateStatus(Long id, JobApplicationStatusUpdateDto request) {
        JobApplicationEntity application = findEntityById(id);
        application.setStatus(request.getStatus().trim().toUpperCase());
        JobApplicationEntity updated = jobApplicationRepository.save(application);

        if (notificationRepository != null && application.getCandidate() != null) {
            try {
                boolean isApproved = "APPROVED".equalsIgnoreCase(request.getStatus());
                String statusMsg = isApproved
                        ? "Sua candidatura para a vaga '" + application.getJob().getName() + "' foi APROVADA! Parabéns!"
                        : "Sua candidatura para a vaga '" + application.getJob().getName() + "' teve o status atualizado para " + request.getStatus() + ".";
                notificationRepository.save(NotificationEntity.builder()
                        .userId(application.getCandidate().getId())
                        .title("Status de candidatura atualizado")
                        .message(statusMsg)
                        .category("Candidatura")
                        .iconType(isApproved ? "celebration" : "bell")
                        .isUnread(true)
                        .createdAt(LocalDateTime.now(ZoneOffset.UTC))
                        .build());
            } catch (Exception ignored) {
            }
        }

        return toResponseDto(updated);
    }

    @Transactional
    public void delete(Long id) {
        JobApplicationEntity application = findEntityById(id);
        jobApplicationRepository.delete(application);
    }

    public JobApplicationEntity findEntityById(Long id) {
        return jobApplicationRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Candidatura", id));
    }

    public JobApplicationResponseDto toResponseDto(JobApplicationEntity entity) {
        JobEntity job = entity.getJob();
        UserEntity candidate = entity.getCandidate();

        Long companyId = (job != null && job.getCompany() != null) ? job.getCompany().getId() : null;
        String companyName = (job != null && job.getCompany() != null) ? job.getCompany().getName() : null;

        return JobApplicationResponseDto.builder()
                .id(entity.getId())
                .jobId(job != null ? job.getId() : null)
                .jobTitle(job != null ? job.getName() : null)
                .jobType(job != null ? job.getType() : null)
                .disabilityType(job != null ? job.getDisabilityType() : null)
                .jobLocation(job != null ? job.getLocation() : null)
                .companyId(companyId)
                .companyName(companyName)
                .candidateId(candidate != null ? candidate.getId() : null)
                .candidateName(candidate != null ? candidate.getUsername() : null)
                .candidateEmail(candidate != null ? candidate.getEmail() : null)
                .candidateCv(candidate != null ? candidate.getCv() : null)
                .status(entity.getStatus())
                .appliedAt(entity.getAppliedAt())
                .build();
    }

    private UserEntity resolveCandidate(Long candidateId, String authenticatedEmail) {
        if (candidateId != null) {
            return userRepository.findById(candidateId)
                    .orElseThrow(() -> new NotFoundException("Usuário", candidateId));
        }
        if (authenticatedEmail != null && !authenticatedEmail.isBlank()) {
            return userRepository.findByEmail(authenticatedEmail)
                    .orElseThrow(() -> new NotFoundException("Usuário autenticado não encontrado"));
        }
        throw new BadRequestException("O candidato da aplicação deve ser informado ou estar autenticado");
    }
}
