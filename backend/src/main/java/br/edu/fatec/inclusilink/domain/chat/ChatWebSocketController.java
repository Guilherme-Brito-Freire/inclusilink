package br.edu.fatec.inclusilink.domain.chat;

import br.edu.fatec.inclusilink.domain.chat.dto.SendMessageRequestDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Slf4j
@Controller
@RequiredArgsConstructor
public class ChatWebSocketController {

    private final ChatWebSocketService chatWebSocketService;

    /**
     * Canal STOMP de envio de mensagem.
     * Clientes publicam para: /app/chat/{chatId}/send
     */
    @MessageMapping("/chat/{chatId}/send")
    public void sendMessage(
            @DestinationVariable Long chatId,
            @Payload SendMessageRequestDto request,
            Principal principal
    ) {
        String email = principal != null ? principal.getName() : null;
        log.info("Mensagem WebSocket recebida para o chat {} por {}", chatId, email);
        chatWebSocketService.sendAndBroadcast(chatId, request, email);
    }
}
