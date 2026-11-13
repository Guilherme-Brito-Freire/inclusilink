package br.edu.fatec.inclusilink.domain.user;

import br.edu.fatec.inclusilink.domain.auth.dto.UserResponseDto;
import br.edu.fatec.inclusilink.domain.user.dto.UserUpdateRequestDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
@Tag(name = "Usuários", description = "Endpoints para consulta e busca de perfis de usuários")
public class UserController {

    private final UserService userService;

    @GetMapping
    @Operation(summary = "Listar ou buscar usuários", description = "Retorna todos os usuários cadastrados com filtro opcional por nome ou e-mail")
    public ResponseEntity<List<UserResponseDto>> findAll(@RequestParam(required = false) String search) {
        List<UserResponseDto> users = userService.findAll(search);
        return ResponseEntity.ok(users);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar perfil de usuário por ID", description = "Retorna os detalhes públicos do perfil de um usuário específico")
    public ResponseEntity<UserResponseDto> findById(@PathVariable Long id) {
        UserResponseDto user = userService.findById(id);
        return ResponseEntity.ok(user);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar perfil de usuário", description = "Atualiza os dados de perfil (nome, e-mail, cpf, currículo/biografia) do usuário autenticado")
    public ResponseEntity<UserResponseDto> update(
            @PathVariable Long id,
            @Valid @RequestBody UserUpdateRequestDto request,
            Authentication authentication
    ) {
        String authEmail = authentication != null ? authentication.getName() : null;
        UserResponseDto updated = userService.update(id, request, authEmail);
        return ResponseEntity.ok(updated);
    }

    @PatchMapping(value = "/{id}/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Atualizar foto de perfil (avatar)", description = "Faz upload da foto de perfil para o MinIO e associa ao usuário")
    public ResponseEntity<UserResponseDto> updateAvatar(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            Authentication authentication
    ) {
        String authEmail = authentication != null ? authentication.getName() : null;
        UserResponseDto updated = userService.updateAvatar(id, file, authEmail);
        return ResponseEntity.ok(updated);
    }

    @GetMapping(value = "/{id}/avatar")
    @Operation(summary = "Obter foto de perfil do usuário", description = "Retorna os bytes da imagem de avatar do usuário armazenada no MinIO")
    public ResponseEntity<byte[]> getAvatar(@PathVariable Long id) {
        UserService.AvatarContent content = userService.getAvatarContent(id);
        return ResponseEntity.ok()
                .contentType(content.mediaType())
                .header(HttpHeaders.CACHE_CONTROL, "no-cache, max-age=0, must-revalidate")
                .body(content.bytes());
    }

    @DeleteMapping("/{id}/avatar")
    @Operation(summary = "Remover foto de perfil", description = "Remove o avatar do usuário e volta para o estado vazio com as iniciais")
    public ResponseEntity<UserResponseDto> deleteAvatar(
            @PathVariable Long id,
            Authentication authentication
    ) {
        String authEmail = authentication != null ? authentication.getName() : null;
        UserResponseDto updated = userService.deleteAvatar(id, authEmail);
        return ResponseEntity.ok(updated);
    }
}
