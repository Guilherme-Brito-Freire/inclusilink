package br.edu.fatec.inclusilink.domain.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResponseDto {
    private Long id;
    private Long userId;
    private String title;
    private String message;
    private String category;
    private String iconType;
    private boolean isUnread;
    private LocalDateTime createdAt;
}
