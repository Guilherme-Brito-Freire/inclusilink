package br.edu.fatec.inclusilink.domain.feed.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommentRequestDto {

    @NotBlank(message = "Nome do autor é obrigatório")
    @Size(min = 2, max = 100, message = "Nome do autor deve ter entre 2 e 100 caracteres")
    private String authorName;

    private String authorRole;

    @NotBlank(message = "O conteúdo do comentário é obrigatório")
    @Size(min = 1, max = 1000, message = "O comentário deve ter entre 1 e 1000 caracteres")
    private String text;
}
