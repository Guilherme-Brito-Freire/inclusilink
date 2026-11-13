package br.edu.fatec.inclusilink.domain.user;

import br.edu.fatec.inclusilink.domain.auth.dto.UserResponseDto;
import br.edu.fatec.inclusilink.domain.user.dto.UserUpdateRequestDto;
import br.edu.fatec.inclusilink.entity.CompanyEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.enums.RoleName;
import br.edu.fatec.inclusilink.exception.BadRequestException;
import br.edu.fatec.inclusilink.exception.ConflictException;
import br.edu.fatec.inclusilink.exception.ForbiddenException;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.UserRepository;
import br.edu.fatec.inclusilink.service.MinioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final MinioService minioService;

    @Transactional(readOnly = true)
    public List<UserResponseDto> findAll(String search) {
        List<UserEntity> users = userRepository.findAll();
        if (search != null && !search.isBlank()) {
            String lower = search.toLowerCase().trim();
            users = users.stream()
                    .filter(u -> (u.getUsername() != null && u.getUsername().toLowerCase().contains(lower)) ||
                                 (u.getEmail() != null && u.getEmail().toLowerCase().contains(lower)))
                    .toList();
        }
        return users.stream().map(this::toResponseDto).toList();
    }

    @Transactional(readOnly = true)
    public UserResponseDto findById(Long id) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Usuário", id));
        return toResponseDto(user);
    }

    @Transactional(readOnly = true)
    public UserResponseDto findByEmail(String email) {
        UserEntity user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new NotFoundException("Usuário não encontrado com e-mail: " + email));
        return toResponseDto(user);
    }

    @Transactional
    public UserResponseDto update(Long id, UserUpdateRequestDto request, String authenticatedEmail) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Usuário", id));

        if (authenticatedEmail != null) {
            UserEntity authUser = userRepository.findByEmail(authenticatedEmail.trim().toLowerCase())
                    .orElseThrow(() -> new NotFoundException("Usuário autenticado não encontrado"));

            boolean isSelf = authUser.getId().equals(user.getId());
            boolean isAdmin = authUser.getRole() == RoleName.ROLE_ADMINISTRATOR;

            if (!isSelf && !isAdmin) {
                throw new ForbiddenException("Você não tem permissão para alterar os dados de outro usuário.");
            }
        }

        if (request.getUsername() != null && !request.getUsername().isBlank()) {
            user.setUsername(request.getUsername().trim());
        }

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            String newEmail = request.getEmail().trim().toLowerCase();
            if (!newEmail.equals(user.getEmail())) {
                if (userRepository.findByEmail(newEmail).isPresent()) {
                    throw new ConflictException("E-mail já cadastrado por outro usuário.");
                }
                user.setEmail(newEmail);
            }
        }

        if (request.getCpf() != null && !request.getCpf().isBlank()) {
            user.setCpf(request.getCpf().trim());
        }

        if (request.getCv() != null) {
            user.setCv(request.getCv().trim());
        }

        UserEntity saved = userRepository.save(user);
        return toResponseDto(saved);
    }

    @Transactional
    public UserResponseDto updateAvatar(Long id, MultipartFile file, String authenticatedEmail) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Usuário", id));

        if (authenticatedEmail != null) {
            UserEntity authUser = userRepository.findByEmail(authenticatedEmail.trim().toLowerCase())
                    .orElseThrow(() -> new NotFoundException("Usuário autenticado não encontrado"));

            boolean isSelf = authUser.getId().equals(user.getId());
            boolean isAdmin = authUser.getRole() == RoleName.ROLE_ADMINISTRATOR;

            if (!isSelf && !isAdmin) {
                throw new ForbiddenException("Você não tem permissão para alterar o avatar de outro usuário.");
            }
        }

        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Nenhum arquivo de imagem foi enviado.");
        }

        String contentType = file.getContentType();
        if (contentType == null || (!contentType.startsWith("image/") && !contentType.equals("application/octet-stream"))) {
            throw new BadRequestException("O arquivo enviado deve ser uma imagem válida (JPEG, PNG, WEBP).");
        }

        String extension = "png";
        if (file.getOriginalFilename() != null && file.getOriginalFilename().contains(".")) {
            extension = file.getOriginalFilename().substring(file.getOriginalFilename().lastIndexOf(".") + 1).toLowerCase();
        }

        String objectName = "avatars/user_" + id + "_" + System.currentTimeMillis() + "." + extension;

        try {
            if (user.getAvatarUrl() != null && user.getAvatarUrl().startsWith("avatars/")) {
                minioService.removeObject(user.getAvatarUrl());
            }

            minioService.upload(objectName, file.getInputStream(), contentType, file.getSize());
            user.setAvatarUrl(objectName);
            UserEntity saved = userRepository.save(user);
            return toResponseDto(saved);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao processar upload do avatar no MinIO: " + e.getMessage(), e);
        }
    }

    public record AvatarContent(byte[] bytes, MediaType mediaType) {}

    @Transactional(readOnly = true)
    public AvatarContent getAvatarContent(Long id) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Usuário", id));

        if (user.getAvatarUrl() == null || user.getAvatarUrl().isBlank()) {
            throw new NotFoundException("Foto de perfil não cadastrada para o usuário " + id);
        }

        MediaType mediaType = MediaTypeFactory.getMediaType(user.getAvatarUrl())
                .orElse(MediaType.IMAGE_JPEG);

        try (InputStream stream = minioService.getObject(user.getAvatarUrl())) {
            return new AvatarContent(stream.readAllBytes(), mediaType);
        } catch (Exception e) {
            throw new NotFoundException("Foto de perfil não encontrada no armazenamento.");
        }
    }

    @Transactional(readOnly = true)
    public byte[] getAvatarBytes(Long id) {
        return getAvatarContent(id).bytes();
    }

    @Transactional
    public UserResponseDto deleteAvatar(Long id, String authenticatedEmail) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Usuário", id));

        if (authenticatedEmail != null) {
            UserEntity authUser = userRepository.findByEmail(authenticatedEmail.trim().toLowerCase())
                    .orElseThrow(() -> new NotFoundException("Usuário autenticado não encontrado"));

            boolean isSelf = authUser.getId().equals(user.getId());
            boolean isAdmin = authUser.getRole() == RoleName.ROLE_ADMINISTRATOR;

            if (!isSelf && !isAdmin) {
                throw new ForbiddenException("Você não tem permissão para remover o avatar de outro usuário.");
            }
        }

        if (user.getAvatarUrl() != null && user.getAvatarUrl().startsWith("avatars/")) {
            minioService.removeObject(user.getAvatarUrl());
        }

        user.setAvatarUrl(null);
        UserEntity saved = userRepository.save(user);
        return toResponseDto(saved);
    }

    public static String buildAvatarUrl(UserEntity user) {
        if (user == null || user.getAvatarUrl() == null || user.getAvatarUrl().isBlank()) {
            return null;
        }
        String version = "";
        String raw = user.getAvatarUrl();
        int lastUnderscore = raw.lastIndexOf('_');
        int lastDot = raw.lastIndexOf('.');
        if (lastUnderscore != -1 && lastDot != -1 && lastDot > lastUnderscore) {
            version = "?v=" + raw.substring(lastUnderscore + 1, lastDot);
        } else {
            version = "?v=" + System.currentTimeMillis();
        }
        return "/users/" + user.getId() + "/avatar" + version;
    }

    private UserResponseDto toResponseDto(UserEntity user) {
        CompanyEntity company = user.getCompany();
        String resolvedAvatarUrl = buildAvatarUrl(user);

        return UserResponseDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .cpf(user.getCpf())
                .role(user.getRole())
                .companyId(company != null ? company.getId() : null)
                .companyName(company != null ? company.getName() : null)
                .cv(user.getCv())
                .avatarUrl(resolvedAvatarUrl)
                .build();
    }
}
