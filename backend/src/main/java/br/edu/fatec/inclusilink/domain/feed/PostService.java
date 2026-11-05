package br.edu.fatec.inclusilink.domain.feed;

import br.edu.fatec.inclusilink.domain.feed.dto.PostRequestDto;
import br.edu.fatec.inclusilink.domain.feed.dto.PostResponseDto;
import br.edu.fatec.inclusilink.entity.PostEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.exception.BadRequestException;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.PostRepository;
import br.edu.fatec.inclusilink.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;

    @Transactional
    public PostResponseDto create(PostRequestDto request, String authenticatedEmail) {
        UserEntity author = resolveAuthor(request.getAuthorId(), authenticatedEmail);

        PostEntity post = PostEntity.builder()
                .name(request.getName())
                .description(request.getDescription())
                .content(request.getContent())
                .author(author)
                .build();

        PostEntity saved = postRepository.save(post);
        return toResponseDto(saved);
    }

    @Transactional(readOnly = true)
    public List<PostResponseDto> findAll() {
        return postRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public PostResponseDto findById(Long id) {
        PostEntity post = findEntityById(id);
        return toResponseDto(post);
    }

    @Transactional(readOnly = true)
    public List<PostResponseDto> findByAuthorId(Long authorId) {
        if (!userRepository.existsById(authorId)) {
            throw new NotFoundException("Usuário", authorId);
        }
        return postRepository.findByAuthorIdOrderByCreatedAtDesc(authorId).stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional
    public PostResponseDto update(Long id, PostRequestDto request) {
        PostEntity post = findEntityById(id);

        post.setName(request.getName());
        post.setDescription(request.getDescription());
        post.setContent(request.getContent());

        PostEntity updated = postRepository.save(post);
        return toResponseDto(updated);
    }

    @Transactional
    public void delete(Long id) {
        PostEntity post = findEntityById(id);
        postRepository.delete(post);
    }

    @Transactional
    public PostResponseDto like(Long id) {
        PostEntity post = findEntityById(id);
        post.setLikes(post.getLikes() + 1);
        PostEntity saved = postRepository.save(post);
        return toResponseDto(saved);
    }

    @Transactional
    public PostResponseDto unlike(Long id) {
        PostEntity post = findEntityById(id);
        post.setLikes(Math.max(0, post.getLikes() - 1));
        PostEntity saved = postRepository.save(post);
        return toResponseDto(saved);
    }

    public PostEntity findEntityById(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Publicação", id));
    }

    public PostResponseDto toResponseDto(PostEntity post) {
        return PostResponseDto.builder()
                .id(post.getId())
                .name(post.getName())
                .description(post.getDescription())
                .content(post.getContent())
                .likes(post.getLikes())
                .authorId(post.getAuthor() != null ? post.getAuthor().getId() : null)
                .authorName(post.getAuthor() != null ? post.getAuthor().getUsername() : null)
                .createdAt(post.getCreatedAt())
                .build();
    }

    private UserEntity resolveAuthor(Long authorId, String authenticatedEmail) {
        if (authorId != null) {
            return userRepository.findById(authorId)
                    .orElseThrow(() -> new NotFoundException("Usuário", authorId));
        }
        if (authenticatedEmail != null) {
            return userRepository.findByEmail(authenticatedEmail)
                    .orElseThrow(() -> new NotFoundException("Usuário autenticado não encontrado"));
        }
        throw new BadRequestException("O autor da publicação deve ser informado");
    }
}
