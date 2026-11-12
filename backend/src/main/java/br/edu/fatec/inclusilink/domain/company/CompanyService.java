package br.edu.fatec.inclusilink.domain.company;

import br.edu.fatec.inclusilink.domain.company.dto.CompanyRequestDto;
import br.edu.fatec.inclusilink.domain.company.dto.CompanyResponseDto;
import br.edu.fatec.inclusilink.domain.company.dto.CompanyUserSummaryDto;
import br.edu.fatec.inclusilink.entity.CompanyEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.enums.RoleName;
import br.edu.fatec.inclusilink.exception.BadRequestException;
import br.edu.fatec.inclusilink.exception.ConflictException;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.CompanyRepository;
import br.edu.fatec.inclusilink.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

    @Transactional
    public CompanyResponseDto create(CompanyRequestDto request) {
        return create(request, null);
    }

    @Transactional
    public CompanyResponseDto create(CompanyRequestDto request, String authenticatedEmail) {
        if (authenticatedEmail != null && !authenticatedEmail.isBlank()) {
            UserEntity currentUser = userRepository.findByEmail(authenticatedEmail.trim().toLowerCase()).orElse(null);
            if (currentUser != null && currentUser.getCompany() != null) {
                throw new ConflictException("Usuário já está vinculado à empresa " + currentUser.getCompany().getName() + " e não pode criar outra");
            }
        }

        if (companyRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("E-mail corporativo já cadastrado");
        }
        if (request.getCnpj() != null && !request.getCnpj().isBlank() && companyRepository.existsByCnpj(request.getCnpj())) {
            throw new ConflictException("CNPJ já cadastrado");
        }

        CompanyEntity company = CompanyEntity.builder()
                .name(request.getName())
                .email(request.getEmail())
                .cnpj(request.getCnpj())
                .build();

        CompanyEntity saved = companyRepository.save(company);

        // Se o usuário está autenticado ao criar a empresa, associa ele imediatamente à empresa criada
        if (authenticatedEmail != null && !authenticatedEmail.isBlank()) {
            userRepository.findByEmail(authenticatedEmail.trim().toLowerCase()).ifPresent(user -> {
                user.setCompany(saved);
                user.setRole(RoleName.ROLE_COMPANY);
                userRepository.save(user);
            });
        }

        return toResponseDto(saved);
    }

    @Transactional(readOnly = true)
    public List<CompanyResponseDto> findAll() {
        return companyRepository.findAll().stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public CompanyResponseDto findById(Long id) {
        CompanyEntity company = findEntityById(id);
        return toResponseDto(company);
    }

    @Transactional
    public CompanyResponseDto update(Long id, CompanyRequestDto request) {
        CompanyEntity company = findEntityById(id);

        if (!company.getEmail().equalsIgnoreCase(request.getEmail()) && companyRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("E-mail corporativo já cadastrado por outra empresa");
        }

        if (request.getCnpj() != null && !request.getCnpj().equals(company.getCnpj()) && companyRepository.existsByCnpj(request.getCnpj())) {
            throw new ConflictException("CNPJ já cadastrado por outra empresa");
        }

        company.setName(request.getName());
        company.setEmail(request.getEmail());
        company.setCnpj(request.getCnpj());

        CompanyEntity updated = companyRepository.save(company);
        return toResponseDto(updated);
    }

    @Transactional
    public void delete(Long id) {
        CompanyEntity company = findEntityById(id);

        // Desvincula usuários da empresa e reverte o role antes de excluí-la
        List<UserEntity> employees = userRepository.findByCompanyId(id);
        for (UserEntity user : employees) {
            user.setCompany(null);
            if (user.getRole() == RoleName.ROLE_COMPANY) {
                user.setRole(RoleName.ROLE_CUSTOMER);
            }
            userRepository.save(user);
        }

        companyRepository.delete(company);
    }

    @Transactional
    public CompanyResponseDto linkUser(Long companyId, Long userId) {
        CompanyEntity company = findEntityById(companyId);
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("Usuário", userId));

        user.setCompany(company);
        user.setRole(RoleName.ROLE_COMPANY);
        userRepository.save(user);

        return toResponseDto(company);
    }

    @Transactional
    public CompanyResponseDto linkUserByEmail(Long companyId, String email) {
        if (email == null || email.isBlank()) {
            throw new BadRequestException("O e-mail do colaborador deve ser informado");
        }

        CompanyEntity company = findEntityById(companyId);
        UserEntity user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new NotFoundException("Usuário não encontrado com o e-mail: " + email));

        user.setCompany(company);
        user.setRole(RoleName.ROLE_COMPANY);
        userRepository.save(user);

        return toResponseDto(company);
    }

    @Transactional
    public CompanyResponseDto unlinkUser(Long companyId, Long userId) {
        CompanyEntity company = findEntityById(companyId);
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("Usuário", userId));

        if (user.getCompany() == null || !user.getCompany().getId().equals(companyId)) {
            throw new BadRequestException("O usuário não pertence a esta empresa");
        }

        user.setCompany(null);
        if (user.getRole() == RoleName.ROLE_COMPANY) {
            user.setRole(RoleName.ROLE_CUSTOMER);
        }
        userRepository.save(user);

        return toResponseDto(company);
    }

    @Transactional(readOnly = true)
    public List<CompanyUserSummaryDto> findEmployees(Long companyId) {
        findEntityById(companyId); // Valida existência da empresa
        return userRepository.findByCompanyId(companyId).stream()
                .map(this::toUserSummaryDto)
                .toList();
    }

    private CompanyEntity findEntityById(Long id) {
        return companyRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Empresa", id));
    }

    private CompanyResponseDto toResponseDto(CompanyEntity company) {
        List<UserEntity> employees = userRepository.findByCompanyId(company.getId());
        List<CompanyUserSummaryDto> employeeSummaries = employees.stream()
                .map(this::toUserSummaryDto)
                .toList();

        return CompanyResponseDto.builder()
                .id(company.getId())
                .name(company.getName())
                .email(company.getEmail())
                .cnpj(company.getCnpj())
                .totalEmployees(employeeSummaries.size())
                .employees(employeeSummaries)
                .build();
    }

    private CompanyUserSummaryDto toUserSummaryDto(UserEntity user) {
        return CompanyUserSummaryDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }
}
