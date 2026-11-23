package br.edu.fatec.inclusilink.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Entity
@Table(name = "tb_notification")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @NotBlank(message = "Título da notificação é obrigatório")
    @Size(min = 2, max = 150, message = "Título deve ter entre 2 e 150 caracteres")
    @Column(nullable = false)
    private String title;

    @NotBlank(message = "Mensagem da notificação é obrigatória")
    @Size(min = 2, max = 500, message = "Mensagem deve ter entre 2 e 500 caracteres")
    @Column(nullable = false)
    private String message;

    @NotBlank(message = "Categoria da notificação é obrigatória")
    private String category;

    @Column(name = "icon_type")
    private String iconType;

    @Column(name = "is_unread", nullable = false)
    @Builder.Default
    private boolean isUnread = true;

    @Column(name = "created_at", nullable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now(ZoneOffset.UTC);
}
