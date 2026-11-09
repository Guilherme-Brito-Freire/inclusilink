package br.edu.fatec.inclusilink.dev;

import br.edu.fatec.inclusilink.dev.dto.DevDatabaseResponseDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@Tag(name = "Dev & Seed Tools", description = "Endpoints isolados para desenvolvimento: povoamento e limpeza do banco com dados dos mocks")
public class DevDatabaseController {

    private final DevDatabaseService devDatabaseService;

    @RequestMapping(
            value = {"/populate", "/dev/populate"},
            method = {RequestMethod.POST, RequestMethod.GET}
    )
    @Operation(
            summary = "Popular o banco de dados com mocks",
            description = "Reseta o banco e carrega todos os dados de mock (usuários, empresas, vagas, candidaturas, posts, comentários, notificações e chats). Retorna as credenciais de teste (admin, candidato e empresa)."
    )
    public ResponseEntity<DevDatabaseResponseDto> populate() {
        DevDatabaseResponseDto response = devDatabaseService.populateDatabase();
        return ResponseEntity.ok(response);
    }

    @RequestMapping(
            value = {"/clear", "/dev/clear"},
            method = {RequestMethod.POST, RequestMethod.GET}
    )
    @Operation(
            summary = "Limpar o banco de dados",
            description = "Executa truncate em cascata de todas as tabelas e recria o usuário administrador padrão para testes."
    )
    public ResponseEntity<DevDatabaseResponseDto> clear() {
        DevDatabaseResponseDto response = devDatabaseService.clearDatabase();
        return ResponseEntity.ok(response);
    }
}
