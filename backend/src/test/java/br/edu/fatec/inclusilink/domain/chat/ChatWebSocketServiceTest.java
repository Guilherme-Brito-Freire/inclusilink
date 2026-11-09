package br.edu.fatec.inclusilink.domain.chat;

import br.edu.fatec.inclusilink.domain.chat.dto.MessageResponseDto;
import br.edu.fatec.inclusilink.domain.chat.dto.SendMessageRequestDto;
import br.edu.fatec.inclusilink.entity.ChatEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.repository.ChatRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ChatWebSocketServiceTest {

    @Mock
    private SimpMessagingTemplate messagingTemplate;

    @Mock
    private ChatService chatService;

    @Mock
    private ChatRepository chatRepository;

    @InjectMocks
    private ChatWebSocketService chatWebSocketService;

    @Test
    @DisplayName("Deve salvar mensagem e transmitir via WebSocket para o chat e destinatário")
    void shouldSaveAndBroadcastMessage() {
        Long chatId = 10L;
        SendMessageRequestDto request = SendMessageRequestDto.builder()
                .senderId(1L)
                .content("Oi!")
                .build();

        MessageResponseDto savedMessage = MessageResponseDto.builder()
                .id(99L)
                .chatId(chatId)
                .senderId(1L)
                .senderName("alice")
                .content("Oi!")
                .sentAt(LocalDateTime.now())
                .build();

        UserEntity user1 = UserEntity.builder().id(1L).username("alice").build();
        UserEntity user2 = UserEntity.builder().id(2L).username("bob").build();
        ChatEntity chat = ChatEntity.builder().id(chatId).user1(user1).user2(user2).build();

        when(chatService.saveMessage(chatId, request, null)).thenReturn(savedMessage);
        when(chatRepository.findById(chatId)).thenReturn(Optional.of(chat));

        MessageResponseDto result = chatWebSocketService.sendAndBroadcast(chatId, request, null);

        assertNotNull(result);
        assertEquals(99L, result.getId());

        // Verifica envio para o tópico público do chat
        verify(messagingTemplate).convertAndSend(eq("/topic/chats/10"), eq(savedMessage));

        // Verifica notificação no tópico privado do destinatário (bob = 2L)
        verify(messagingTemplate).convertAndSend(eq("/topic/users/2/messages"), eq(savedMessage));
    }

    @Test
    @DisplayName("Deve transmitir alteração de status do chat")
    void shouldBroadcastStatusChange() {
        chatWebSocketService.broadcastStatusChange(10L, "CLOSED");

        verify(messagingTemplate).convertAndSend(eq("/topic/chats/10/status"), any(Object.class));
    }
}
