package br.edu.fatec.inclusilink.domain.notification;

import br.edu.fatec.inclusilink.domain.notification.dto.NotificationRequestDto;
import br.edu.fatec.inclusilink.domain.notification.dto.NotificationResponseDto;
import br.edu.fatec.inclusilink.entity.NotificationEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.repository.NotificationRepository;
import br.edu.fatec.inclusilink.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private NotificationRepository notificationRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private NotificationService notificationService;

    @Test
    @DisplayName("Deve criar notificação com sucesso")
    void shouldCreateNotification() {
        NotificationRequestDto request = NotificationRequestDto.builder()
                .userId(1L)
                .title("Nova vaga")
                .message("Uma nova vaga compatível com seu perfil")
                .category("vaga")
                .iconType("work")
                .build();

        NotificationEntity savedEntity = NotificationEntity.builder()
                .id(10L)
                .userId(1L)
                .title("Nova vaga")
                .message("Uma nova vaga compatível com seu perfil")
                .category("vaga")
                .iconType("work")
                .isUnread(true)
                .createdAt(LocalDateTime.now())
                .build();

        when(notificationRepository.save(any(NotificationEntity.class))).thenReturn(savedEntity);

        NotificationResponseDto response = notificationService.create(request);

        assertThat(response).isNotNull();
        assertThat(response.getId()).isEqualTo(10L);
        assertThat(response.isUnread()).isTrue();
        verify(notificationRepository, times(1)).save(any(NotificationEntity.class));
    }

    @Test
    @DisplayName("Deve contar notificações não lidas com userId informado")
    void shouldCountUnreadWithUserId() {
        when(notificationRepository.countUnread(1L)).thenReturn(4L);

        long count = notificationService.countUnread(1L, null);

        assertThat(count).isEqualTo(4L);
        verify(notificationRepository, times(1)).countUnread(1L);
    }

    @Test
    @DisplayName("Deve contar notificações não lidas a partir do email do usuário autenticado")
    void shouldCountUnreadWithEmail() {
        UserEntity user = UserEntity.builder().id(2L).email("user@exemplo.com").build();
        when(userRepository.findByEmail("user@exemplo.com")).thenReturn(Optional.of(user));
        when(notificationRepository.countUnread(2L)).thenReturn(3L);

        long count = notificationService.countUnread(null, "user@exemplo.com");

        assertThat(count).isEqualTo(3L);
        verify(notificationRepository, times(1)).countUnread(2L);
    }

    @Test
    @DisplayName("Deve marcar todas as notificações como lidas")
    void shouldMarkAllAsRead() {
        NotificationEntity n1 = NotificationEntity.builder().id(1L).isUnread(true).build();
        NotificationEntity n2 = NotificationEntity.builder().id(2L).isUnread(true).build();

        when(notificationRepository.findByUserIdOrderByCreatedAtDesc(1L)).thenReturn(List.of(n1, n2));

        notificationService.markAllAsRead(1L, null);

        assertThat(n1.isUnread()).isFalse();
        assertThat(n2.isUnread()).isFalse();
        verify(notificationRepository, times(1)).saveAll(any());
    }
}
