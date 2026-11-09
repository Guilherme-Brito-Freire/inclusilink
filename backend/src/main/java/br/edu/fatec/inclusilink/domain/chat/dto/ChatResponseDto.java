package br.edu.fatec.inclusilink.domain.chat.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatResponseDto {

    private Long id;
    private Long user1Id;
    private String user1Name;
    private String user1Email;
    private Long user2Id;
    private String user2Name;
    private String user2Email;
    private String status;
    private LocalDateTime createdAt;
    private long totalMessages;
    private MessageResponseDto lastMessage;
}
