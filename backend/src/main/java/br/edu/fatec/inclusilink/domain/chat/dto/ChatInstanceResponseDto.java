package br.edu.fatec.inclusilink.domain.chat.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatInstanceResponseDto {

    private Long chatId;
    private String status;
    private String wsEndpoint;
    private String sessionTicket;
    private int ticketExpiresInSeconds;
    private String topicDestination;
    private String userNotificationDestination;
    private String appSendDestination;
    private InterlocutorDto interlocutor;
    private JobContextDto jobContext;
    private List<MessageResponseDto> recentMessages;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InterlocutorDto {
        private Long id;
        private String name;
        private String email;
        private String role;
        private String companyName;
        private String avatarUrl;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JobContextDto {
        private Long id;
        private String title;
        private String workModel;
    }
}
