package br.edu.fatec.inclusilink.domain.feed.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PostResponseDto {
    private Long id;
    private String name;
    private String description;
    private String content;
    private int likes;
    private Long authorId;
    private String authorName;
    private LocalDateTime createdAt;
}
