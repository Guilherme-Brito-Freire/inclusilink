package br.edu.fatec.inclusilink.domain.feed.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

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
    private String tag;
    private String location;
    private String bannerHighlight;
    private Long authorId;
    private String authorName;
    private LocalDateTime createdAt;

    @Builder.Default
    private List<String> accessibilityFeatures = new ArrayList<>();

    @Builder.Default
    private List<String> highlights = new ArrayList<>();

    @Builder.Default
    private List<CommentResponseDto> comments = new ArrayList<>();
}
