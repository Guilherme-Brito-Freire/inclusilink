package br.edu.fatec.inclusilink.repository;

import br.edu.fatec.inclusilink.entity.NotificationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<NotificationEntity, Long> {
    List<NotificationEntity> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<NotificationEntity> findAllByOrderByCreatedAtDesc();

    @Query("SELECT COUNT(n) FROM NotificationEntity n WHERE n.isUnread = true AND (:userId IS NULL OR n.userId = :userId)")
    long countUnread(@Param("userId") Long userId);
}
