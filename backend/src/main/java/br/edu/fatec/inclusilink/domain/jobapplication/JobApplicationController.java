package br.edu.fatec.inclusilink.domain.jobapplication;

import br.edu.fatec.inclusilink.domain.jobapplication.dto.JobApplicationRequestDto;
import br.edu.fatec.inclusilink.domain.jobapplication.dto.JobApplicationResponseDto;
import br.edu.fatec.inclusilink.domain.jobapplication.dto.JobApplicationStatusUpdateDto;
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
@RequestMapping("/job-applications")
@RequiredArgsConstructor
@Tag(name = "Candidaturas", description = "Endpoints para gerenciamento de candidaturas a vagas de emprego")
public class JobApplicationController {

    private final JobApplicationService jobApplicationService;

    @PostMapping
    @Operation(summary = "Candidatar-se a uma vaga", description = "Registra a candidatura de um candidato para uma vaga específica")
    public ResponseEntity<JobApplicationResponseDto> apply(
            @Valid @RequestBody JobApplicationRequestDto request,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        JobApplicationResponseDto response = jobApplicationService.create(request, email);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "Listar todas as candidaturas", description = "Retorna a lista de todas as candidaturas ordenadas pela data mais recente")
    public ResponseEntity<List<JobApplicationResponseDto>> findAll() {
        List<JobApplicationResponseDto> list = jobApplicationService.findAll();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar candidatura por ID", description = "Retorna os detalhes de uma candidatura específica")
    public ResponseEntity<JobApplicationResponseDto> findById(@PathVariable Long id) {
        JobApplicationResponseDto response = jobApplicationService.findById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/job/{jobId}")
    @Operation(summary = "Listar candidaturas por vaga", description = "Retorna todos os candidatos inscritos em uma determinada vaga")
    public ResponseEntity<List<JobApplicationResponseDto>> findByJobId(@PathVariable Long jobId) {
        List<JobApplicationResponseDto> list = jobApplicationService.findByJobId(jobId);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/candidate/{candidateId}")
    @Operation(summary = "Listar candidaturas por candidato", description = "Retorna o histórico de candidaturas de um usuário candidato")
    public ResponseEntity<List<JobApplicationResponseDto>> findByCandidateId(@PathVariable Long candidateId) {
        List<JobApplicationResponseDto> list = jobApplicationService.findByCandidateId(candidateId);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/my")
    @Operation(summary = "Listar minhas candidaturas", description = "Retorna as candidaturas do candidato atualmente autenticado")
    public ResponseEntity<List<JobApplicationResponseDto>> findMyApplications(Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        List<JobApplicationResponseDto> list = jobApplicationService.findMyApplications(email);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/company/{companyId}")
    @Operation(summary = "Listar candidaturas por empresa", description = "Retorna todas as candidaturas recebidas para as vagas da empresa informada")
    public ResponseEntity<List<JobApplicationResponseDto>> findByCompanyId(@PathVariable Long companyId) {
        List<JobApplicationResponseDto> list = jobApplicationService.findByCompanyId(companyId);
        return ResponseEntity.ok(list);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Atualizar status da candidatura", description = "Atualiza a situação da candidatura (ex: PENDING, APPROVED, REJECTED)")
    public ResponseEntity<JobApplicationResponseDto> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody JobApplicationStatusUpdateDto request
    ) {
        JobApplicationResponseDto response = jobApplicationService.updateStatus(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Cancelar/remover candidatura", description = "Exclui a candidatura do sistema")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        jobApplicationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
