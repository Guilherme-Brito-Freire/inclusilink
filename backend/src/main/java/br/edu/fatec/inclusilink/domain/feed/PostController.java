package br.edu.fatec.inclusilink.domain.feed;

import br.edu.fatec.inclusilink.domain.feed.dto.CommentRequestDto;
import br.edu.fatec.inclusilink.domain.feed.dto.CommentResponseDto;
import br.edu.fatec.inclusilink.domain.feed.dto.PostRequestDto;
import br.edu.fatec.inclusilink.domain.feed.dto.PostResponseDto;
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
@RequestMapping("/posts")
@RequiredArgsConstructor
@Tag(name = "Posts", description = "Endpoints para gerenciamento de publicações da plataforma")
public class PostController {

    private final PostService postService;

    @PostMapping
    @Operation(summary = "Criar publicação", description = "Publica um novo post associado ao autor informado ou ao usuário autenticado")
    public ResponseEntity<PostResponseDto> create(
            @Valid @RequestBody PostRequestDto request,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        PostResponseDto response = postService.create(request, email);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "Listar publicações", description = "Retorna todas as publicações da plataforma em ordem cronológica decrescente")
    public ResponseEntity<List<PostResponseDto>> findAll() {
        List<PostResponseDto> list = postService.findAll();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar publicação por ID", description = "Retorna os detalhes de uma publicação específica")
    public ResponseEntity<PostResponseDto> findById(@PathVariable Long id) {
        PostResponseDto response = postService.findById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/user/{authorId}")
    @Operation(summary = "Listar publicações por usuário", description = "Retorna todas as publicações feitas por um usuário específico")
    public ResponseEntity<List<PostResponseDto>> findByAuthorId(@PathVariable Long authorId) {
        List<PostResponseDto> list = postService.findByAuthorId(authorId);
        return ResponseEntity.ok(list);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar publicação", description = "Atualiza o título, descrição ou conteúdo de uma publicação")
    public ResponseEntity<PostResponseDto> update(
            @PathVariable Long id,
            @Valid @RequestBody PostRequestDto request
    ) {
        PostResponseDto response = postService.update(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Excluir publicação", description = "Remove uma publicação da plataforma")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        postService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/like")
    @Operation(summary = "Curtir publicação", description = "Incrementa o número de curtidas da publicação")
    public ResponseEntity<PostResponseDto> like(@PathVariable Long id) {
        PostResponseDto response = postService.like(id);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}/like")
    @Operation(summary = "Descurtir publicação", description = "Decrementa o contador de curtidas da publicação")
    public ResponseEntity<PostResponseDto> unlike(@PathVariable Long id) {
        PostResponseDto response = postService.unlike(id);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/comments")
    @Operation(summary = "Adicionar comentário", description = "Adiciona um comentário a uma publicação")
    public ResponseEntity<CommentResponseDto> addComment(
            @PathVariable Long id,
            @Valid @RequestBody CommentRequestDto request) {
        CommentResponseDto response = postService.addComment(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}/comments")
    @Operation(summary = "Listar comentários da publicação", description = "Retorna todos os comentários de uma publicação")
    public ResponseEntity<List<CommentResponseDto>> findComments(@PathVariable Long id) {
        List<CommentResponseDto> response = postService.findCommentsByPostId(id);
        return ResponseEntity.ok(response);
    }
}
