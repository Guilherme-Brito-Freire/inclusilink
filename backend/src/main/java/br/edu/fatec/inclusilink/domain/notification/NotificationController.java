package br.edu.fatec.inclusilink.domain.notification;

import br.edu.fatec.inclusilink.domain.notification.dto.NotificationRequestDto;
import br.edu.fatec.inclusilink.domain.notification.dto.NotificationResponseDto;
import br.edu.fatec.inclusilink.domain.notification.dto.UnreadCountResponseDto;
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
@RequestMapping("/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "Endpoints para envio e consulta de notificações de usuários")
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping
    @Operation(summary = "Criar nova notificação")
    public ResponseEntity<NotificationResponseDto> create(@Valid @RequestBody NotificationRequestDto request) {
        NotificationResponseDto response = notificationService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "Listar todas as notificações ou do usuário autenticado")
    public ResponseEntity<List<NotificationResponseDto>> findAll(
            @RequestParam(required = false) Long userId,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(notificationService.findForUserOrAll(userId, email));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Listar notificações de um usuário específico")
    public ResponseEntity<List<NotificationResponseDto>> findByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(notificationService.findByUserId(userId));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Marcar notificação como lida")
    public ResponseEntity<NotificationResponseDto> markAsRead(@PathVariable Long id) {
        return ResponseEntity.ok(notificationService.markAsRead(id));
    }

    @GetMapping("/unread/count")
    @Operation(summary = "Obter quantidade de notificações não lidas")
    public ResponseEntity<UnreadCountResponseDto> countUnread(
            @RequestParam(required = false) Long userId,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        long count = notificationService.countUnread(userId, email);
        return ResponseEntity.ok(new UnreadCountResponseDto(count));
    }

    @GetMapping("/unread-count")
    @Operation(summary = "Alias para obter quantidade de notificações não lidas")
    public ResponseEntity<UnreadCountResponseDto> countUnreadAlias(
            @RequestParam(required = false) Long userId,
            Authentication authentication
    ) {
        return countUnread(userId, authentication);
    }

    @PatchMapping("/read-all")
    @Operation(summary = "Marcar todas as notificações como lidas")
    public ResponseEntity<Void> markAllAsRead(
            @RequestParam(required = false) Long userId,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        notificationService.markAllAsRead(userId, email);
        return ResponseEntity.noContent().build();
    }
}
