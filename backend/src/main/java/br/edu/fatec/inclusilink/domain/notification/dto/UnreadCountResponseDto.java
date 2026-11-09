package br.edu.fatec.inclusilink.domain.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Resposta contendo a quantidade de notificações não lidas")
public class UnreadCountResponseDto {

    @Schema(description = "Quantidade de notificações não lidas", example = "3")
    private long count;
}
