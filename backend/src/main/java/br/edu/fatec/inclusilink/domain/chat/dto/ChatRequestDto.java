package br.edu.fatec.inclusilink.domain.chat.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatRequestDto {

    private Long user1Id;

    @NotNull(message = "O ID do destinatário é obrigatório")
    private Long recipientId;
}
