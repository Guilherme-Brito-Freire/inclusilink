package br.edu.fatec.inclusilink.domain.job;

import br.edu.fatec.inclusilink.domain.job.dto.JobRequestDto;
import br.edu.fatec.inclusilink.domain.job.dto.JobResponseDto;
import br.edu.fatec.inclusilink.entity.CompanyEntity;
import br.edu.fatec.inclusilink.entity.JobEntity;
import br.edu.fatec.inclusilink.exception.BadRequestException;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.CompanyRepository;
import br.edu.fatec.inclusilink.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final CompanyRepository companyRepository;

    @Transactional
    public JobResponseDto create(JobRequestDto request) {
        CompanyEntity company = companyRepository.findById(request.getCompanyId())
                .orElseThrow(() -> new NotFoundException("Empresa", request.getCompanyId()));

        if (request.getExpirationDate() != null && request.getStartDate() != null) {
            if (request.getExpirationDate().isBefore(request.getStartDate())) {
                throw new BadRequestException("Data de expiração não pode ser anterior à data de início da vaga");
            }
        }

        JobEntity job = JobEntity.builder()
                .name(request.getName().trim())
                .type(request.getType().trim())
                .disabilityType(request.getDisabilityType().trim())
                .workModel(request.getWorkModel().trim())
                .salaryRange(request.getSalaryRange().trim())
                .location(request.getLocation().trim())
                .address(request.getAddress().trim())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .fullDescription(request.getFullDescription().trim())
                .startDate(request.getStartDate())
                .expirationDate(request.getExpirationDate())
                .company(company)
                .requirements(request.getRequirements() != null ? new ArrayList<>(request.getRequirements()) : new ArrayList<>())
                .benefits(request.getBenefits() != null ? new ArrayList<>(request.getBenefits()) : new ArrayList<>())
                .accessibilityBadges(request.getAccessibilityBadges() != null ? new ArrayList<>(request.getAccessibilityBadges()) : new ArrayList<>())
                .build();

        JobEntity saved = jobRepository.save(job);
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<JobResponseDto> findAll(String search, String workModel) {
        List<JobEntity> jobs = jobRepository.findAll();
        return jobs.stream()
                .filter(job -> {
                    if (search != null && !search.isBlank()) {
                        String s = search.toLowerCase();
                        boolean matchName = job.getName() != null && job.getName().toLowerCase().contains(s);
                        boolean matchDesc = job.getFullDescription() != null && job.getFullDescription().toLowerCase().contains(s);
                        boolean matchLocation = job.getLocation() != null && job.getLocation().toLowerCase().contains(s);
                        boolean matchCompany = job.getCompany() != null && job.getCompany().getName().toLowerCase().contains(s);
                        if (!matchName && !matchDesc && !matchLocation && !matchCompany) {
                            return false;
                        }
                    }
                    if (workModel != null && !workModel.isBlank()) {
                        if (job.getWorkModel() == null || !job.getWorkModel().equalsIgnoreCase(workModel.trim())) {
                            return false;
                        }
                    }
                    return true;
                })
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public JobResponseDto findById(Long id) {
        JobEntity job = jobRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Vaga", id));
        return toDto(job);
    }

    @Transactional(readOnly = true)
    public List<JobResponseDto> findByCompanyId(Long companyId) {
        if (!companyRepository.existsById(companyId)) {
            throw new NotFoundException("Empresa", companyId);
        }
        return jobRepository.findByCompanyId(companyId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public JobResponseDto update(Long id, JobRequestDto request) {
        JobEntity job = jobRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Vaga", id));

        CompanyEntity company = companyRepository.findById(request.getCompanyId())
                .orElseThrow(() -> new NotFoundException("Empresa", request.getCompanyId()));

        if (request.getExpirationDate() != null && request.getStartDate() != null) {
            if (request.getExpirationDate().isBefore(request.getStartDate())) {
                throw new BadRequestException("Data de expiração não pode ser anterior à data de início da vaga");
            }
        }

        job.setName(request.getName().trim());
        job.setType(request.getType().trim());
        job.setDisabilityType(request.getDisabilityType().trim());
        job.setWorkModel(request.getWorkModel().trim());
        job.setSalaryRange(request.getSalaryRange().trim());
        job.setLocation(request.getLocation().trim());
        job.setAddress(request.getAddress().trim());
        job.setLatitude(request.getLatitude());
        job.setLongitude(request.getLongitude());
        job.setFullDescription(request.getFullDescription().trim());
        job.setStartDate(request.getStartDate());
        job.setExpirationDate(request.getExpirationDate());
        job.setCompany(company);

        if (request.getRequirements() != null) {
            job.getRequirements().clear();
            job.getRequirements().addAll(request.getRequirements());
        }
        if (request.getBenefits() != null) {
            job.getBenefits().clear();
            job.getBenefits().addAll(request.getBenefits());
        }
        if (request.getAccessibilityBadges() != null) {
            job.getAccessibilityBadges().clear();
            job.getAccessibilityBadges().addAll(request.getAccessibilityBadges());
        }

        JobEntity updated = jobRepository.save(job);
        return toDto(updated);
    }

    @Transactional
    public void delete(Long id) {
        JobEntity job = jobRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Vaga", id));
        jobRepository.delete(job);
    }

    private JobResponseDto toDto(JobEntity entity) {
        return JobResponseDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .type(entity.getType())
                .disabilityType(entity.getDisabilityType())
                .workModel(entity.getWorkModel())
                .salaryRange(entity.getSalaryRange())
                .location(entity.getLocation())
                .address(entity.getAddress())
                .latitude(entity.getLatitude())
                .longitude(entity.getLongitude())
                .fullDescription(entity.getFullDescription())
                .startDate(entity.getStartDate())
                .expirationDate(entity.getExpirationDate())
                .companyId(entity.getCompany() != null ? entity.getCompany().getId() : null)
                .companyName(entity.getCompany() != null ? entity.getCompany().getName() : null)
                .companyCnpj(entity.getCompany() != null ? entity.getCompany().getCnpj() : null)
                .requirements(entity.getRequirements() != null ? new ArrayList<>(entity.getRequirements()) : new ArrayList<>())
                .benefits(entity.getBenefits() != null ? new ArrayList<>(entity.getBenefits()) : new ArrayList<>())
                .accessibilityBadges(entity.getAccessibilityBadges() != null ? new ArrayList<>(entity.getAccessibilityBadges()) : new ArrayList<>())
                .applicationCount(entity.getApplications() != null ? entity.getApplications().size() : 0)
                .build();
    }
}
