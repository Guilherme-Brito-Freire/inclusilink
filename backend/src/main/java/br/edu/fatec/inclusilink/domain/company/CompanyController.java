package br.edu.fatec.inclusilink.domain.company;

import br.edu.fatec.inclusilink.domain.company.dto.CompanyRequestDto;
import br.edu.fatec.inclusilink.domain.company.dto.CompanyResponseDto;
import br.edu.fatec.inclusilink.domain.company.dto.CompanyUserSummaryDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/companies")
@RequiredArgsConstructor
@Tag(name = "Empresas", description = "Endpoints para gerenciamento de empresas e associação de usuários")
public class CompanyController {

    private final CompanyService companyService;

    @PostMapping
    @Operation(summary = "Cadastrar empresa", description = "Cria uma nova organização parceira na plataforma e vincula o usuário autenticado")
    public ResponseEntity<CompanyResponseDto> create(
            @Valid @RequestBody CompanyRequestDto request,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        CompanyResponseDto response = companyService.create(request, email);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "Listar empresas", description = "Retorna a listagem de todas as empresas cadastradas")
    public ResponseEntity<List<CompanyResponseDto>> findAll() {
        List<CompanyResponseDto> list = companyService.findAll();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar empresa por ID", description = "Retorna os detalhes de uma empresa e seus colaboradores")
    public ResponseEntity<CompanyResponseDto> findById(@PathVariable Long id) {
        CompanyResponseDto response = companyService.findById(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar empresa", description = "Atualiza os dados de cadastro de uma empresa existente")
    public ResponseEntity<CompanyResponseDto> update(
            @PathVariable Long id,
            @Valid @RequestBody CompanyRequestDto request
    ) {
        CompanyResponseDto response = companyService.update(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Excluir empresa", description = "Remove a empresa e desvincula seus colaboradores")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        companyService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{companyId}/users/{userId}")
    @Operation(summary = "Vincular usuário à empresa por ID", description = "Associa um usuário existente como colaborador da empresa")
    public ResponseEntity<CompanyResponseDto> linkUser(
            @PathVariable Long companyId,
            @PathVariable Long userId
    ) {
        CompanyResponseDto response = companyService.linkUser(companyId, userId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{companyId}/users")
    @Operation(summary = "Vincular usuário à empresa por E-mail", description = "Busca usuário pelo e-mail e o associa à empresa como colaborador")
    public ResponseEntity<CompanyResponseDto> linkUserByEmail(
            @PathVariable Long companyId,
            @RequestParam String email
    ) {
        CompanyResponseDto response = companyService.linkUserByEmail(companyId, email);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{companyId}/users/{userId}")
    @Operation(summary = "Desvincular usuário da empresa", description = "Remove a associação entre o usuário e a empresa")
    public ResponseEntity<CompanyResponseDto> unlinkUser(
            @PathVariable Long companyId,
            @PathVariable Long userId
    ) {
        CompanyResponseDto response = companyService.unlinkUser(companyId, userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{companyId}/users")
    @Operation(summary = "Listar colaboradores da empresa", description = "Retorna todos os usuários associados a esta empresa")
    public ResponseEntity<List<CompanyUserSummaryDto>> findEmployees(@PathVariable Long companyId) {
        List<CompanyUserSummaryDto> employees = companyService.findEmployees(companyId);
        return ResponseEntity.ok(employees);
    }
}
