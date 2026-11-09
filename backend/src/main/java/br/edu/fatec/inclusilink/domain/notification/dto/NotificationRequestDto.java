package br.edu.fatec.inclusilink.domain.notification.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationRequestDto {

    @NotNull(message = "ID do usuário destinatário é obrigatório")
    private Long userId;

    @NotBlank(message = "Título é obrigatório")
    @Size(min = 2, max = 150, message = "Título deve ter entre 2 e 150 caracteres")
    private String title;

    @NotBlank(message = "Mensagem é obrigatória")
    @Size(min = 2, max = 500, message = "Mensagem deve ter entre 2 e 500 caracteres")
    private String message;

    @NotBlank(message = "Categoria é obrigatória")
    private String category;

    private String iconType;
}
