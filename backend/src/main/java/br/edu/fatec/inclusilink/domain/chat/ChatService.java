package br.edu.fatec.inclusilink.domain.chat;

import br.edu.fatec.inclusilink.domain.chat.dto.*;
import br.edu.fatec.inclusilink.entity.ChatEntity;
import br.edu.fatec.inclusilink.entity.MessageEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.exception.BadRequestException;
import br.edu.fatec.inclusilink.exception.ForbiddenException;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.ChatRepository;
import br.edu.fatec.inclusilink.repository.JobRepository;
import br.edu.fatec.inclusilink.repository.MessageRepository;
import br.edu.fatec.inclusilink.repository.UserRepository;
import br.edu.fatec.inclusilink.service.JwtTokenService;
import br.edu.fatec.inclusilink.domain.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatRepository chatRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final JwtTokenService jwtTokenService;

    @Transactional
    public ChatInstanceResponseDto initiateChatInstance(ChatInstanceRequestDto request, String authenticatedEmail) {
        UserEntity currentUser = resolveUser(null, authenticatedEmail);
        UserEntity targetUser = null;

        if (request.getTargetUserId() != null && request.getTargetUserId() > 0) {
            targetUser = userRepository.findById(request.getTargetUserId()).orElse(null);
        }

        // Se não foi fornecido targetUserId diretamente, busca o recrutador responsável pela vaga
        if (targetUser == null && request.getJobId() != null) {
            var jobOpt = jobRepository.findById(request.getJobId());
            if (jobOpt.isPresent() && jobOpt.get().getCompany() != null) {
                var companyUsers = userRepository.findByCompanyId(jobOpt.get().getCompany().getId());
                if (!companyUsers.isEmpty()) {
                    targetUser = companyUsers.get(0);
                }
            }
        }

        if (targetUser == null) {
            throw new NotFoundException("Usuário destinatário ou empresa da vaga não encontrados");
        }

        final UserEntity recipient = targetUser;

        if (currentUser.getId().equals(recipient.getId())) {
            throw new BadRequestException("Não é possível iniciar uma conversa consigo mesmo");
        }

        ChatEntity chat = chatRepository.findChatBetweenUsers(currentUser.getId(), recipient.getId())
                .orElseGet(() -> {
                    ChatEntity newChat = ChatEntity.builder()
                            .user1(currentUser)
                            .user2(recipient)
                            .status("ACTIVE")
                            .createdAt(LocalDateTime.now(ZoneOffset.UTC))
                            .build();
                    return chatRepository.save(newChat);
                });

        String sessionTicket = jwtTokenService.generateWebSocketTicket(currentUser.getEmail(), chat.getId());
        List<MessageResponseDto> recentMessages = findMessagesByChatId(chat.getId());

        ChatInstanceResponseDto.JobContextDto jobContext = null;
        if (request.getJobId() != null) {
            var jobOpt = jobRepository.findById(request.getJobId());
            if (jobOpt.isPresent()) {
                var job = jobOpt.get();
                jobContext = ChatInstanceResponseDto.JobContextDto.builder()
                        .id(job.getId())
                        .title(job.getName())
                        .workModel(job.getWorkModel())
                        .build();
            }
        }

        String roleStr = recipient.getRole() != null ? recipient.getRole().name() : "ROLE_CUSTOMER";
        String companyName = recipient.getCompany() != null ? recipient.getCompany().getName() : null;
        String avatarUrl = UserService.buildAvatarUrl(recipient);

        ChatInstanceResponseDto.InterlocutorDto interlocutor = ChatInstanceResponseDto.InterlocutorDto.builder()
                .id(recipient.getId())
                .name(recipient.getUsername())
                .email(recipient.getEmail())
                .role(roleStr)
                .companyName(companyName)
                .avatarUrl(avatarUrl)
                .build();

        return ChatInstanceResponseDto.builder()
                .chatId(chat.getId())
                .status(chat.getStatus())
                .wsEndpoint("/ws-chat")
                .sessionTicket(sessionTicket)
                .ticketExpiresInSeconds(60)
                .topicDestination("/topic/chats/" + chat.getId())
                .userNotificationDestination("/topic/users/" + currentUser.getId() + "/messages")
                .appSendDestination("/app/chat/" + chat.getId() + "/send")
                .interlocutor(interlocutor)
                .jobContext(jobContext)
                .recentMessages(recentMessages)
                .build();
    }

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
                            .createdAt(LocalDateTime.now(ZoneOffset.UTC))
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
        return findMessagesByChatId(chatId, 0, 30, null);
    }

    @Transactional(readOnly = true)
    public List<MessageResponseDto> findMessagesByChatId(Long chatId, Integer page, Integer size, Long beforeId) {
        if (!chatRepository.existsById(chatId)) {
            throw new NotFoundException("Chat", chatId);
        }

        int pageSize = (size != null && size > 0) ? Math.min(size, 100) : 30;
        int pageIndex = (page != null && page >= 0) ? page : 0;
        Pageable pageable = PageRequest.of(beforeId != null ? 0 : pageIndex, pageSize);

        List<MessageEntity> entities;
        if (beforeId != null && beforeId > 0) {
            entities = messageRepository.findByChatIdAndIdLessThanOrderBySentAtDesc(chatId, beforeId, pageable);
        } else {
            entities = messageRepository.findByChatIdOrderBySentAtDesc(chatId, pageable);
        }

        List<MessageResponseDto> result = new ArrayList<>(entities.stream()
                .map(this::toMessageResponseDto)
                .toList());
        Collections.reverse(result);
        return result;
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
                .sentAt(LocalDateTime.now(ZoneOffset.UTC))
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
