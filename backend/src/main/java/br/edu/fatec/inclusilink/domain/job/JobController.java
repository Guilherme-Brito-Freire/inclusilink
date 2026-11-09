package br.edu.fatec.inclusilink.domain.job;

import br.edu.fatec.inclusilink.domain.job.dto.JobRequestDto;
import br.edu.fatec.inclusilink.domain.job.dto.JobResponseDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/jobs")
@RequiredArgsConstructor
@Tag(name = "Jobs", description = "Endpoints para gerenciamento e busca de vagas de emprego inclusivas")
public class JobController {

    private final JobService jobService;

    @PostMapping
    @Operation(summary = "Criar nova vaga de emprego")
    public ResponseEntity<JobResponseDto> create(@Valid @RequestBody JobRequestDto request) {
        JobResponseDto response = jobService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "Listar todas as vagas com filtros opcionais de busca e modalidade")
    public ResponseEntity<List<JobResponseDto>> findAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String workModel) {
        List<JobResponseDto> response = jobService.findAll(search, workModel);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar vaga por ID")
    public ResponseEntity<JobResponseDto> findById(@PathVariable Long id) {
        JobResponseDto response = jobService.findById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/company/{companyId}")
    @Operation(summary = "Listar vagas vinculadas a uma empresa específica")
    public ResponseEntity<List<JobResponseDto>> findByCompanyId(@PathVariable Long companyId) {
        List<JobResponseDto> response = jobService.findByCompanyId(companyId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar dados de uma vaga existente")
    public ResponseEntity<JobResponseDto> update(
            @PathVariable Long id,
            @Valid @RequestBody JobRequestDto request) {
        JobResponseDto response = jobService.update(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Remover uma vaga")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        jobService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
