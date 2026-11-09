package br.edu.fatec.inclusilink.domain.chat.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SendMessageRequestDto {

    private Long senderId;

    @NotBlank(message = "O conteúdo da mensagem não pode estar vazio")
    private String content;
}
