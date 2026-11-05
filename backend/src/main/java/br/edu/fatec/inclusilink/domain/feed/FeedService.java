package br.edu.fatec.inclusilink.domain.feed;

import br.edu.fatec.inclusilink.domain.feed.dto.FeedRequestDto;
import br.edu.fatec.inclusilink.domain.feed.dto.FeedResponseDto;
import br.edu.fatec.inclusilink.domain.feed.dto.PostResponseDto;
import br.edu.fatec.inclusilink.entity.FeedEntity;
import br.edu.fatec.inclusilink.entity.PostEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.exception.ConflictException;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.FeedRepository;
import br.edu.fatec.inclusilink.repository.PostRepository;
import br.edu.fatec.inclusilink.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FeedService {

    private final FeedRepository feedRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final PostService postService;

    @Transactional
    public FeedResponseDto create(FeedRequestDto request) {
        if (feedRepository.existsByUserId(request.getUserId())) {
            throw new ConflictException("Usuário já possui um feed cadastrado");
        }

        UserEntity user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new NotFoundException("Usuário", request.getUserId()));

        List<PostEntity> posts = new ArrayList<>();
        if (request.getPostIds() != null && !request.getPostIds().isEmpty()) {
            posts = postRepository.findAllById(request.getPostIds());
        }

        FeedEntity feed = FeedEntity.builder()
                .trend(request.getTrend() != null ? request.getTrend() : "#Inclusão #Tecnologia #Acessibilidade")
                .user(user)
                .posts(posts)
                .build();

        FeedEntity saved = feedRepository.save(feed);
        return toResponseDto(saved);
    }

    @Transactional(readOnly = true)
    public List<FeedResponseDto> findAll() {
        return feedRepository.findAll().stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public FeedResponseDto findById(Long id) {
        FeedEntity feed = findEntityById(id);
        return toResponseDto(feed);
    }

    /**
     * Equivalente ao método mostrar() do diagrama de classes.
     * Recupera o feed do usuário ou o gera automaticamente se ainda não existir.
     */
    @Transactional
    public FeedResponseDto mostrar(Long userId) {
        FeedEntity feed = feedRepository.findByUserId(userId)
                .orElseGet(() -> createDefaultFeed(userId));

        return toResponseDto(feed);
    }

    /**
     * Equivalente ao método gerar() do diagrama de classes.
     * Recalcula o feed do usuário adicionando as publicações mais recentes da plataforma.
     */
    @Transactional
    public FeedResponseDto gerar(Long userId) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("Usuário", userId));

        FeedEntity feed = feedRepository.findByUserId(userId)
                .orElse(FeedEntity.builder().user(user).build());

        List<PostEntity> recentPosts = postRepository.findAllByOrderByCreatedAtDesc();
        feed.setPosts(new ArrayList<>(recentPosts));
        if (feed.getTrend() == null || feed.getTrend().isBlank()) {
            feed.setTrend("#Inclusão #Acessibilidade #Oportunidades");
        }

        FeedEntity saved = feedRepository.save(feed);
        return toResponseDto(saved);
    }

    @Transactional
    public FeedResponseDto update(Long id, FeedRequestDto request) {
        FeedEntity feed = findEntityById(id);

        feed.setTrend(request.getTrend());
        if (request.getPostIds() != null) {
            List<PostEntity> posts = postRepository.findAllById(request.getPostIds());
            feed.setPosts(posts);
        }

        FeedEntity updated = feedRepository.save(feed);
        return toResponseDto(updated);
    }

    @Transactional
    public void delete(Long id) {
        FeedEntity feed = findEntityById(id);
        feedRepository.delete(feed);
    }

    @Transactional
    public FeedResponseDto addPost(Long feedId, Long postId) {
        FeedEntity feed = findEntityById(feedId);
        PostEntity post = postService.findEntityById(postId);

        if (!feed.getPosts().contains(post)) {
            feed.getPosts().add(0, post); // Adiciona no início do feed
            feed = feedRepository.save(feed);
        }

        return toResponseDto(feed);
    }

    @Transactional
    public FeedResponseDto removePost(Long feedId, Long postId) {
        FeedEntity feed = findEntityById(feedId);
        PostEntity post = postService.findEntityById(postId);

        feed.getPosts().remove(post);
        FeedEntity updated = feedRepository.save(feed);
        return toResponseDto(updated);
    }

    private FeedEntity findEntityById(Long id) {
        return feedRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Feed", id));
    }

    private FeedEntity createDefaultFeed(Long userId) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("Usuário", userId));

        List<PostEntity> initialPosts = postRepository.findAllByOrderByCreatedAtDesc();

        FeedEntity newFeed = FeedEntity.builder()
                .user(user)
                .trend("#Inclusão #Diversidade #VagasPCD")
                .posts(new ArrayList<>(initialPosts))
                .build();

        return feedRepository.save(newFeed);
    }

    private FeedResponseDto toResponseDto(FeedEntity feed) {
        List<PostResponseDto> postDtos = feed.getPosts().stream()
                .map(postService::toResponseDto)
                .toList();

        return FeedResponseDto.builder()
                .id(feed.getId())
                .trend(feed.getTrend())
                .userId(feed.getUser() != null ? feed.getUser().getId() : null)
                .userName(feed.getUser() != null ? feed.getUser().getUsername() : null)
                .totalPosts(postDtos.size())
                .posts(postDtos)
                .build();
    }
}
