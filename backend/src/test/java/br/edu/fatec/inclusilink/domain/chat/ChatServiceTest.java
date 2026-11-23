package br.edu.fatec.inclusilink.domain.chat;

import br.edu.fatec.inclusilink.domain.chat.dto.*;
import br.edu.fatec.inclusilink.entity.ChatEntity;
import br.edu.fatec.inclusilink.entity.MessageEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.exception.BadRequestException;
import br.edu.fatec.inclusilink.exception.ForbiddenException;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.ChatRepository;
import br.edu.fatec.inclusilink.repository.MessageRepository;
import br.edu.fatec.inclusilink.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ChatServiceTest {

    @Mock
    private ChatRepository chatRepository;

    @Mock
    private MessageRepository messageRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ChatService chatService;

    private UserEntity user1;
    private UserEntity user2;
    private UserEntity user3;
    private ChatEntity chat;
    private MessageEntity message;

    @BeforeEach
    void setUp() {
        user1 = UserEntity.builder().id(1L).username("alice").email("alice@mail.com").build();
        user2 = UserEntity.builder().id(2L).username("bob").email("bob@mail.com").build();
        user3 = UserEntity.builder().id(3L).username("charlie").email("charlie@mail.com").build();

        chat = ChatEntity.builder()
                .id(10L)
                .user1(user1)
                .user2(user2)
                .status("ACTIVE")
                .createdAt(LocalDateTime.now())
                .build();

        message = MessageEntity.builder()
                .id(100L)
                .chat(chat)
                .sender(user1)
                .content("Olá Bob!")
                .sentAt(LocalDateTime.now())
                .build();
    }

    @Test
    @DisplayName("Deve criar novo chat quando não existir conversa prévia entre os usuários")
    void shouldCreateNewChatWhenNoneExists() {
        ChatRequestDto request = ChatRequestDto.builder()
                .user1Id(1L)
                .recipientId(2L)
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user1));
        when(userRepository.findById(2L)).thenReturn(Optional.of(user2));
        when(chatRepository.findChatBetweenUsers(1L, 2L)).thenReturn(Optional.empty());
        when(chatRepository.save(any(ChatEntity.class))).thenReturn(chat);

        ChatResponseDto response = chatService.getOrCreateChat(request, null);

        assertNotNull(response);
        assertEquals(10L, response.getId());
        assertEquals("alice", response.getUser1Name());
        assertEquals("bob", response.getUser2Name());
        verify(chatRepository).save(any(ChatEntity.class));
    }

    @Test
    @DisplayName("Deve retornar chat existente sem duplicar")
    void shouldReturnExistingChatWithoutCreatingDuplicate() {
        ChatRequestDto request = ChatRequestDto.builder()
                .recipientId(2L)
                .build();

        when(userRepository.findByEmail("alice@mail.com")).thenReturn(Optional.of(user1));
        when(userRepository.findById(2L)).thenReturn(Optional.of(user2));
        when(chatRepository.findChatBetweenUsers(1L, 2L)).thenReturn(Optional.of(chat));

        ChatResponseDto response = chatService.getOrCreateChat(request, "alice@mail.com");

        assertNotNull(response);
        assertEquals(10L, response.getId());
        verify(chatRepository, never()).save(any(ChatEntity.class));
    }

    @Test
    @DisplayName("Deve lançar BadRequestException ao tentar criar chat consigo mesmo")
    void shouldThrowBadRequestExceptionWhenSameUser() {
        ChatRequestDto request = ChatRequestDto.builder()
                .user1Id(1L)
                .recipientId(1L)
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user1));

        assertThrows(BadRequestException.class, () -> chatService.getOrCreateChat(request, null));
    }

    @Test
    @DisplayName("Deve salvar mensagem com sucesso para participante válido")
    void shouldSaveMessageSuccessfully() {
        SendMessageRequestDto request = SendMessageRequestDto.builder()
                .content("Olá Bob!")
                .build();

        when(chatRepository.findById(10L)).thenReturn(Optional.of(chat));
        when(userRepository.findByEmail("alice@mail.com")).thenReturn(Optional.of(user1));
        when(messageRepository.save(any(MessageEntity.class))).thenReturn(message);

        MessageResponseDto response = chatService.saveMessage(10L, request, "alice@mail.com");

        assertNotNull(response);
        assertEquals("Olá Bob!", response.getContent());
        assertEquals(1L, response.getSenderId());
    }

    @Test
    @DisplayName("Deve lançar ForbiddenException se o remetente não for participante do chat")
    void shouldThrowForbiddenWhenUserNotInChat() {
        SendMessageRequestDto request = SendMessageRequestDto.builder()
                .senderId(3L)
                .content("Invasão")
                .build();

        when(chatRepository.findById(10L)).thenReturn(Optional.of(chat));
        when(userRepository.findById(3L)).thenReturn(Optional.of(user3));

        assertThrows(ForbiddenException.class, () -> chatService.saveMessage(10L, request, null));
        verify(messageRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve lançar BadRequestException se o chat estiver inativo")
    void shouldThrowBadRequestWhenChatInactive() {
        chat.setStatus("CLOSED");

        SendMessageRequestDto request = SendMessageRequestDto.builder()
                .senderId(1L)
                .content("Mensagem tardia")
                .build();

        when(chatRepository.findById(10L)).thenReturn(Optional.of(chat));

        assertThrows(BadRequestException.class, () -> chatService.saveMessage(10L, request, null));
    }

    @Test
    @DisplayName("Deve listar histórico de mensagens do chat")
    void shouldListMessagesByChatId() {
        when(chatRepository.existsById(10L)).thenReturn(true);
        when(messageRepository.findByChatIdOrderBySentAtDesc(anyLong(), any(Pageable.class))).thenReturn(List.of(message));

        List<MessageResponseDto> messages = chatService.findMessagesByChatId(10L);

        assertEquals(1, messages.size());
        assertEquals("Olá Bob!", messages.get(0).getContent());
    }

    @Test
    @DisplayName("Deve atualizar o status do chat")
    void shouldUpdateChatStatus() {
        ChatStatusUpdateDto request = ChatStatusUpdateDto.builder().status("ARCHIVED").build();

        when(chatRepository.findById(10L)).thenReturn(Optional.of(chat));
        when(chatRepository.save(any(ChatEntity.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ChatResponseDto response = chatService.updateStatus(10L, request);

        assertEquals("ARCHIVED", response.getStatus());
    }
}
