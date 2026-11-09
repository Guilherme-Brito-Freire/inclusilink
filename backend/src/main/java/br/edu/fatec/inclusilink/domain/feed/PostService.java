package br.edu.fatec.inclusilink.domain.feed;

import br.edu.fatec.inclusilink.domain.feed.dto.CommentRequestDto;
import br.edu.fatec.inclusilink.domain.feed.dto.CommentResponseDto;
import br.edu.fatec.inclusilink.domain.feed.dto.PostRequestDto;
import br.edu.fatec.inclusilink.domain.feed.dto.PostResponseDto;
import br.edu.fatec.inclusilink.entity.CommentEntity;
import br.edu.fatec.inclusilink.entity.PostEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.exception.BadRequestException;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.CommentRepository;
import br.edu.fatec.inclusilink.repository.PostRepository;
import br.edu.fatec.inclusilink.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;

    @Transactional
    public PostResponseDto create(PostRequestDto request, String authenticatedEmail) {
        UserEntity author = resolveAuthor(request.getAuthorId(), authenticatedEmail);

        PostEntity post = PostEntity.builder()
                .name(request.getName().trim())
                .description(request.getDescription() != null ? request.getDescription().trim() : null)
                .content(request.getContent().trim())
                .tag(request.getTag() != null ? request.getTag().trim() : null)
                .location(request.getLocation() != null ? request.getLocation().trim() : null)
                .bannerHighlight(request.getBannerHighlight() != null ? request.getBannerHighlight().trim() : null)
                .accessibilityFeatures(request.getAccessibilityFeatures() != null ? new ArrayList<>(request.getAccessibilityFeatures()) : new ArrayList<>())
                .highlights(request.getHighlights() != null ? new ArrayList<>(request.getHighlights()) : new ArrayList<>())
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

        post.setName(request.getName().trim());
        post.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        post.setContent(request.getContent().trim());
        if (request.getTag() != null) post.setTag(request.getTag().trim());
        if (request.getLocation() != null) post.setLocation(request.getLocation().trim());
        if (request.getBannerHighlight() != null) post.setBannerHighlight(request.getBannerHighlight().trim());

        if (request.getAccessibilityFeatures() != null) {
            post.getAccessibilityFeatures().clear();
            post.getAccessibilityFeatures().addAll(request.getAccessibilityFeatures());
        }
        if (request.getHighlights() != null) {
            post.getHighlights().clear();
            post.getHighlights().addAll(request.getHighlights());
        }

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

    @Transactional
    public CommentResponseDto addComment(Long postId, CommentRequestDto request) {
        PostEntity post = findEntityById(postId);

        CommentEntity comment = CommentEntity.builder()
                .post(post)
                .authorName(request.getAuthorName().trim())
                .authorRole(request.getAuthorRole() != null ? request.getAuthorRole().trim() : null)
                .text(request.getText().trim())
                .build();

        CommentEntity saved = commentRepository.save(comment);
        return toCommentDto(saved);
    }

    @Transactional(readOnly = true)
    public List<CommentResponseDto> findCommentsByPostId(Long postId) {
        if (!postRepository.existsById(postId)) {
            throw new NotFoundException("Publicação", postId);
        }
        return commentRepository.findByPostIdOrderByCreatedAtDesc(postId).stream()
                .map(this::toCommentDto)
                .toList();
    }

    public PostEntity findEntityById(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Publicação", id));
    }

    public PostResponseDto toResponseDto(PostEntity post) {
        List<CommentResponseDto> commentDtos = post.getComments() != null
                ? post.getComments().stream().map(this::toCommentDto).toList()
                : new ArrayList<>();

        return PostResponseDto.builder()
                .id(post.getId())
                .name(post.getName())
                .description(post.getDescription())
                .content(post.getContent())
                .likes(post.getLikes())
                .tag(post.getTag())
                .location(post.getLocation())
                .bannerHighlight(post.getBannerHighlight())
                .authorId(post.getAuthor() != null ? post.getAuthor().getId() : null)
                .authorName(post.getAuthor() != null ? post.getAuthor().getUsername() : null)
                .createdAt(post.getCreatedAt())
                .accessibilityFeatures(post.getAccessibilityFeatures() != null ? new ArrayList<>(post.getAccessibilityFeatures()) : new ArrayList<>())
                .highlights(post.getHighlights() != null ? new ArrayList<>(post.getHighlights()) : new ArrayList<>())
                .comments(commentDtos)
                .build();
    }

    public CommentResponseDto toCommentDto(CommentEntity comment) {
        return CommentResponseDto.builder()
                .id(comment.getId())
                .postId(comment.getPost() != null ? comment.getPost().getId() : null)
                .authorName(comment.getAuthorName())
                .authorRole(comment.getAuthorRole())
                .text(comment.getText())
                .createdAt(comment.getCreatedAt())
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
