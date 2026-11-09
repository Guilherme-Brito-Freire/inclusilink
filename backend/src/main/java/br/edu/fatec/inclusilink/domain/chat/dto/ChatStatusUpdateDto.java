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
public class ChatStatusUpdateDto {

    @NotBlank(message = "O status do chat é obrigatório")
    private String status;
}
