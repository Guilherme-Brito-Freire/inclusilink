package br.edu.fatec.inclusilink.domain.feed.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PostRequestDto {

    @NotBlank(message = "O título/nome da postagem é obrigatório")
    @Size(min = 2, max = 150, message = "O título deve ter entre 2 e 150 caracteres")
    private String name;

    private String description;

    @NotBlank(message = "O conteúdo da postagem é obrigatório")
    @Size(min = 2, max = 5000, message = "O conteúdo deve ter entre 2 e 5000 caracteres")
    private String content;

    private String tag;

    private String location;

    private String bannerHighlight;

    private Long authorId;

    @Builder.Default
    private List<String> accessibilityFeatures = new ArrayList<>();

    @Builder.Default
    private List<String> highlights = new ArrayList<>();
}
