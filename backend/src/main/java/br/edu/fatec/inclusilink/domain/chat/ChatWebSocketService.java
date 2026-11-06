package br.edu.fatec.inclusilink.domain.chat;

import br.edu.fatec.inclusilink.domain.chat.dto.MessageResponseDto;
import br.edu.fatec.inclusilink.domain.chat.dto.SendMessageRequestDto;
import br.edu.fatec.inclusilink.entity.ChatEntity;
import br.edu.fatec.inclusilink.repository.ChatRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatWebSocketService {

    private final SimpMessagingTemplate messagingTemplate;
    private final ChatService chatService;
    private final ChatRepository chatRepository;

    /**
     * Salva a mensagem no banco de dados e a encaminha em tempo real
     * para o tópico da conversa e para o canal privado do destinatário.
     */
    public MessageResponseDto sendAndBroadcast(Long chatId, SendMessageRequestDto request, String authenticatedEmail) {
        MessageResponseDto message = chatService.saveMessage(chatId, request, authenticatedEmail);

        broadcastMessage(chatId, message);

        notifyRecipient(chatId, message);

        return message;
    }

    /**
     * Envia a mensagem para todos os assinantes do tópico do chat específico.
     * Ex: /topic/chats/12
     */
    public void broadcastMessage(Long chatId, MessageResponseDto message) {
        String destination = "/topic/chats/" + chatId;
        log.info("Enviando mensagem WebSocket para destino: {}", destination);
        messagingTemplate.convertAndSend(destination, message);
    }

    /**
     * Notifica o destinatário individualmente sobre a chegada de uma nova mensagem em um de seus chats.
     * Ex: /topic/users/5/messages
     */
    public void notifyRecipient(Long chatId, MessageResponseDto message) {
        chatRepository.findById(chatId).ifPresent(chat -> {
            Long recipientId = chat.getUser1().getId().equals(message.getSenderId())
                    ? chat.getUser2().getId()
                    : chat.getUser1().getId();

            String userDestination = "/topic/users/" + recipientId + "/messages";
            log.info("Notificando destinatário {} via WebSocket em: {}", recipientId, userDestination);
            messagingTemplate.convertAndSend(userDestination, message);
        });
    }

    /**
     * Envia notificação de alteração de status do chat (ex: finalizado, reaberto).
     * Ex: /topic/chats/12/status
     */
    public void broadcastStatusChange(Long chatId, String status) {
        String destination = "/topic/chats/" + chatId + "/status";
        log.info("Transmitindo alteração de status para chat {}: {}", chatId, status);
        messagingTemplate.convertAndSend(destination, (Object) Map.of(
                "chatId", chatId,
                "status", status
        ));
    }
}
