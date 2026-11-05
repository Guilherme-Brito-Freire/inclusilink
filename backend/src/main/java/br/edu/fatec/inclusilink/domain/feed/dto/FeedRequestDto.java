package br.edu.fatec.inclusilink.domain.feed.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeedRequestDto {

    private String trend;

    @NotNull(message = "O ID do usuário proprietário do feed é obrigatório")
    private Long userId;

    private List<Long> postIds;
}
