package br.edu.fatec.inclusilink.domain.chat;

import br.edu.fatec.inclusilink.domain.chat.dto.*;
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
@RequestMapping("/chats")
@RequiredArgsConstructor
@Tag(name = "Chat", description = "Endpoints para gerenciamento de conversas e mensagens em tempo real")
public class ChatController {

    private final ChatService chatService;
    private final ChatWebSocketService chatWebSocketService;

    @PostMapping("/instance")
    @Operation(summary = "Autenticar e instanciar sessão de chat", description = "Valida os participantes, recupera ou inicializa a conversa, gera o ticket de autenticação WebSocket de uso único e retorna as rotas STOMP")
    public ResponseEntity<ChatInstanceResponseDto> initiateInstance(
            @Valid @RequestBody ChatInstanceRequestDto request,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        ChatInstanceResponseDto response = chatService.initiateChatInstance(request, email);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    @Operation(summary = "Criar ou obter conversa", description = "Inicia uma nova conversa entre dois usuários ou retorna a existente")
    public ResponseEntity<ChatResponseDto> getOrCreateChat(
            @Valid @RequestBody ChatRequestDto request,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        ChatResponseDto response = chatService.getOrCreateChat(request, email);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "Listar conversas do usuário", description = "Retorna todas as conversas do usuário autenticado ou informado")
    public ResponseEntity<List<ChatResponseDto>> findUserChats(
            @RequestParam(required = false) Long userId,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        List<ChatResponseDto> list = chatService.findUserChats(userId, email);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar conversa por ID", description = "Retorna os detalhes de um chat específico")
    public ResponseEntity<ChatResponseDto> findById(@PathVariable Long id) {
        ChatResponseDto response = chatService.findById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/messages")
    @Operation(summary = "Listar histórico de mensagens com paginação", description = "Retorna mensagens enviadas em uma conversa ordenadas cronologicamente. Suporta paginação (page, size) ou cursor de mensagens anteriores (beforeId).")
    public ResponseEntity<List<MessageResponseDto>> findMessages(
            @PathVariable Long id,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "30") int size,
            @RequestParam(required = false) Long beforeId
    ) {
        List<MessageResponseDto> messages = chatService.findMessagesByChatId(id, page, size, beforeId);
        return ResponseEntity.ok(messages);
    }

    @PostMapping("/{id}/messages")
    @Operation(summary = "Enviar mensagem", description = "Persiste a mensagem e transmite em tempo real via WebSocket para o chat e destinatário")
    public ResponseEntity<MessageResponseDto> sendMessage(
            @PathVariable Long id,
            @Valid @RequestBody SendMessageRequestDto request,
            Authentication authentication
    ) {
        String email = authentication != null ? authentication.getName() : null;
        MessageResponseDto message = chatWebSocketService.sendAndBroadcast(id, request, email);
        return ResponseEntity.status(HttpStatus.CREATED).body(message);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Atualizar status do chat", description = "Atualiza a situação da conversa (ex: ACTIVE, ARCHIVED, CLOSED)")
    public ResponseEntity<ChatResponseDto> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ChatStatusUpdateDto request
    ) {
        ChatResponseDto response = chatService.updateStatus(id, request);
        chatWebSocketService.broadcastStatusChange(id, response.getStatus());
        return ResponseEntity.ok(response);
    }
}
