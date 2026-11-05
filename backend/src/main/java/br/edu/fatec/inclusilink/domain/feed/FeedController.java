package br.edu.fatec.inclusilink.domain.feed;

import br.edu.fatec.inclusilink.domain.feed.dto.FeedRequestDto;
import br.edu.fatec.inclusilink.domain.feed.dto.FeedResponseDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/feed")
@RequiredArgsConstructor
@Tag(name = "Feed", description = "Endpoints para visualização, geração e gerenciamento de feeds")
public class FeedController {

    private final FeedService feedService;

    @PostMapping
    @Operation(summary = "Criar feed manualmente", description = "Cria uma configuração de feed personalizada para um usuário")
    public ResponseEntity<FeedResponseDto> create(@Valid @RequestBody FeedRequestDto request) {
        FeedResponseDto response = feedService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "Listar todos os feeds", description = "Retorna todos os feeds registrados no sistema")
    public ResponseEntity<List<FeedResponseDto>> findAll() {
        List<FeedResponseDto> list = feedService.findAll();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar feed por ID", description = "Retorna os detalhes de um feed específico")
    public ResponseEntity<FeedResponseDto> findById(@PathVariable Long id) {
        FeedResponseDto response = feedService.findById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Mostrar feed do usuário", description = "Equivalente ao método mostrar() do diagrama: exibe o feed personalizado do usuário")
    public ResponseEntity<FeedResponseDto> mostrar(@PathVariable Long userId) {
        FeedResponseDto response = feedService.mostrar(userId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/user/{userId}/generate")
    @Operation(summary = "Gerar / recalcular feed do usuário", description = "Equivalente ao método gerar() do diagrama: atualiza o feed com as publicações mais recentes")
    public ResponseEntity<FeedResponseDto> gerar(@PathVariable Long userId) {
        FeedResponseDto response = feedService.gerar(userId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar feed", description = "Atualiza tendência ou lista de posts de um feed")
    public ResponseEntity<FeedResponseDto> update(
            @PathVariable Long id,
            @Valid @RequestBody FeedRequestDto request
    ) {
        FeedResponseDto response = feedService.update(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Excluir feed", description = "Remove um feed do sistema")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        feedService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{feedId}/posts/{postId}")
    @Operation(summary = "Adicionar post ao feed", description = "Inclui uma publicação específica dentro do feed informado")
    public ResponseEntity<FeedResponseDto> addPost(
            @PathVariable Long feedId,
            @PathVariable Long postId
    ) {
        FeedResponseDto response = feedService.addPost(feedId, postId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{feedId}/posts/{postId}")
    @Operation(summary = "Remover post do feed", description = "Retira uma publicação específica do feed informado")
    public ResponseEntity<FeedResponseDto> removePost(
            @PathVariable Long feedId,
            @PathVariable Long postId
    ) {
        FeedResponseDto response = feedService.removePost(feedId, postId);
        return ResponseEntity.ok(response);
    }
}
