package br.edu.fatec.inclusilink.domain.feed.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeedResponseDto {
    private Long id;
    private String trend;
    private Long userId;
    private String userName;
    private int totalPosts;
    private List<PostResponseDto> posts;
}
