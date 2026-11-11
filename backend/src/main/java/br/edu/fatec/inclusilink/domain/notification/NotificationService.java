package br.edu.fatec.inclusilink.domain.notification;

import br.edu.fatec.inclusilink.domain.notification.dto.NotificationRequestDto;
import br.edu.fatec.inclusilink.domain.notification.dto.NotificationResponseDto;
import br.edu.fatec.inclusilink.entity.NotificationEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.NotificationRepository;
import br.edu.fatec.inclusilink.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Transactional
    public NotificationResponseDto create(NotificationRequestDto request) {
        NotificationEntity notification = NotificationEntity.builder()
                .userId(request.getUserId())
                .title(request.getTitle().trim())
                .message(request.getMessage().trim())
                .category(request.getCategory().trim())
                .iconType(request.getIconType() != null ? request.getIconType().trim() : "bell")
                .isUnread(true)
                .build();

        NotificationEntity saved = notificationRepository.save(notification);
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponseDto> findByUserId(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<NotificationResponseDto> findAll() {
        return notificationRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<NotificationResponseDto> findForUserOrAll(Long userId, String email) {
        Long targetUserId = userId;
        if (targetUserId == null && email != null) {
            targetUserId = userRepository.findByEmail(email)
                    .map(UserEntity::getId)
                    .orElse(null);
        }
        List<NotificationEntity> list = targetUserId != null
                ? notificationRepository.findByUserIdOrderByCreatedAtDesc(targetUserId)
                : notificationRepository.findAllByOrderByCreatedAtDesc();
        return list.stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public NotificationResponseDto markAsRead(Long id) {
        NotificationEntity notification = notificationRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Notificação", id));
        notification.setUnread(false);
        NotificationEntity updated = notificationRepository.save(notification);
        return toDto(updated);
    }

    @Transactional(readOnly = true)
    public long countUnread(Long userId, String email) {
        Long targetUserId = userId;
        if (targetUserId == null && email != null) {
            targetUserId = userRepository.findByEmail(email)
                    .map(UserEntity::getId)
                    .orElse(null);
        }
        return notificationRepository.countUnread(targetUserId);
    }

    @Transactional
    public void markAllAsRead(Long userId, String email) {
        Long targetUserId = userId;
        if (targetUserId == null && email != null) {
            targetUserId = userRepository.findByEmail(email)
                    .map(UserEntity::getId)
                    .orElse(null);
        }
        List<NotificationEntity> list = targetUserId != null
                ? notificationRepository.findByUserIdOrderByCreatedAtDesc(targetUserId)
                : notificationRepository.findAll();
        list.stream()
                .filter(NotificationEntity::isUnread)
                .forEach(n -> n.setUnread(false));
        notificationRepository.saveAll(list);
    }

    private NotificationResponseDto toDto(NotificationEntity entity) {
        return NotificationResponseDto.builder()
                .id(entity.getId())
                .userId(entity.getUserId())
                .title(entity.getTitle())
                .message(entity.getMessage())
                .category(entity.getCategory())
                .iconType(entity.getIconType())
                .isUnread(entity.isUnread())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
