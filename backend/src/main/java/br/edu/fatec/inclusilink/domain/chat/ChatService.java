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
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatRepository chatRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    @Transactional
    public ChatResponseDto getOrCreateChat(ChatRequestDto request, String authenticatedEmail) {
        UserEntity user1 = resolveUser(request.getUser1Id(), authenticatedEmail);
        UserEntity user2 = userRepository.findById(request.getRecipientId())
                .orElseThrow(() -> new NotFoundException("Usuário destinatário", request.getRecipientId()));

        if (user1.getId().equals(user2.getId())) {
            throw new BadRequestException("Não é possível iniciar uma conversa consigo mesmo");
        }

        ChatEntity chat = chatRepository.findChatBetweenUsers(user1.getId(), user2.getId())
                .orElseGet(() -> {
                    ChatEntity newChat = ChatEntity.builder()
                            .user1(user1)
                            .user2(user2)
                            .status("ACTIVE")
                            .createdAt(LocalDateTime.now())
                            .build();
                    return chatRepository.save(newChat);
                });

        return toChatResponseDto(chat);
    }

    @Transactional(readOnly = true)
    public List<ChatResponseDto> findUserChats(Long userId, String authenticatedEmail) {
        UserEntity user = resolveUser(userId, authenticatedEmail);
        return chatRepository.findByUserId(user.getId()).stream()
                .map(this::toChatResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ChatResponseDto findById(Long id) {
        ChatEntity chat = findEntityById(id);
        return toChatResponseDto(chat);
    }

    @Transactional(readOnly = true)
    public List<MessageResponseDto> findMessagesByChatId(Long chatId) {
        if (!chatRepository.existsById(chatId)) {
            throw new NotFoundException("Chat", chatId);
        }
        return messageRepository.findByChatIdOrderBySentAtAsc(chatId).stream()
                .map(this::toMessageResponseDto)
                .toList();
    }

    @Transactional
    public MessageResponseDto saveMessage(Long chatId, SendMessageRequestDto request, String authenticatedEmail) {
        ChatEntity chat = findEntityById(chatId);

        if (!"ACTIVE".equalsIgnoreCase(chat.getStatus())) {
            throw new BadRequestException("O chat está inativo ou finalizado");
        }

        UserEntity sender = resolveUser(request.getSenderId(), authenticatedEmail);

        if (!sender.getId().equals(chat.getUser1().getId()) && !sender.getId().equals(chat.getUser2().getId())) {
            throw new ForbiddenException("O usuário não é participante deste chat");
        }

        MessageEntity message = MessageEntity.builder()
                .chat(chat)
                .sender(sender)
                .content(request.getContent().trim())
                .sentAt(LocalDateTime.now())
                .build();

        MessageEntity saved = messageRepository.save(message);
        return toMessageResponseDto(saved);
    }

    @Transactional
    public ChatResponseDto updateStatus(Long id, ChatStatusUpdateDto request) {
        ChatEntity chat = findEntityById(id);
        chat.setStatus(request.getStatus().trim().toUpperCase());
        ChatEntity updated = chatRepository.save(chat);
        return toChatResponseDto(updated);
    }

    public ChatEntity findEntityById(Long id) {
        return chatRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Chat", id));
    }

    public ChatResponseDto toChatResponseDto(ChatEntity chat) {
        long totalMessages = messageRepository.countByChatId(chat.getId());
        MessageResponseDto lastMessage = messageRepository.findFirstByChatIdOrderBySentAtDesc(chat.getId())
                .map(this::toMessageResponseDto)
                .orElse(null);

        return ChatResponseDto.builder()
                .id(chat.getId())
                .user1Id(chat.getUser1() != null ? chat.getUser1().getId() : null)
                .user1Name(chat.getUser1() != null ? chat.getUser1().getUsername() : null)
                .user1Email(chat.getUser1() != null ? chat.getUser1().getEmail() : null)
                .user2Id(chat.getUser2() != null ? chat.getUser2().getId() : null)
                .user2Name(chat.getUser2() != null ? chat.getUser2().getUsername() : null)
                .user2Email(chat.getUser2() != null ? chat.getUser2().getEmail() : null)
                .status(chat.getStatus())
                .createdAt(chat.getCreatedAt())
                .totalMessages(totalMessages)
                .lastMessage(lastMessage)
                .build();
    }

    public MessageResponseDto toMessageResponseDto(MessageEntity message) {
        return MessageResponseDto.builder()
                .id(message.getId())
                .chatId(message.getChat() != null ? message.getChat().getId() : null)
                .senderId(message.getSender() != null ? message.getSender().getId() : null)
                .senderName(message.getSender() != null ? message.getSender().getUsername() : null)
                .content(message.getContent())
                .sentAt(message.getSentAt())
                .build();
    }

    private UserEntity resolveUser(Long userId, String authenticatedEmail) {
        if (userId != null) {
            return userRepository.findById(userId)
                    .orElseThrow(() -> new NotFoundException("Usuário", userId));
        }
        if (authenticatedEmail != null && !authenticatedEmail.isBlank()) {
            return userRepository.findByEmail(authenticatedEmail)
                    .orElseThrow(() -> new NotFoundException("Usuário autenticado não encontrado"));
        }
        throw new BadRequestException("O usuário deve ser informado ou estar autenticado");
    }
}
