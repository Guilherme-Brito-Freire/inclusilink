package br.edu.fatec.inclusilink.domain.auth;

import br.edu.fatec.inclusilink.domain.auth.dto.AuthResponseDto;
import br.edu.fatec.inclusilink.domain.auth.dto.ChangePasswordRequestDto;
import br.edu.fatec.inclusilink.domain.auth.dto.LoginRequestDto;
import br.edu.fatec.inclusilink.domain.auth.dto.RegisterRequestDto;
import br.edu.fatec.inclusilink.domain.auth.dto.UserResponseDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/auth")
@Tag(name = "Autenticação", description = "Endpoints de login, cadastro e consulta de perfil")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    @Operation(summary = "Realiza login", description = "Autentica usuário e retorna o token JWT")
    @SecurityRequirements
    public ResponseEntity<AuthResponseDto> login(@Valid @RequestBody LoginRequestDto request) {
        AuthResponseDto response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    @Operation(summary = "Cadastra novo usuário", description = "Cria um novo usuário ou empresa e retorna o token JWT")
    @SecurityRequirements
    public ResponseEntity<AuthResponseDto> register(@Valid @RequestBody RegisterRequestDto request) {
        AuthResponseDto response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/me")
    @Operation(summary = "Obtém perfil atual", description = "Retorna os dados do usuário autenticado via token JWT")
    public ResponseEntity<UserResponseDto> me(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        UserResponseDto response = authService.getProfile(authentication.getName());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/change-password")
    @Operation(summary = "Altera senha", description = "Altera a senha do usuário autenticado validando a senha atual")
    public ResponseEntity<Void> changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequestDto request
    ) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        authService.changePassword(authentication.getName(), request);
        return ResponseEntity.noContent().build();
    }
}
