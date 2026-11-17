package br.edu.fatec.inclusilink.repository;

import br.edu.fatec.inclusilink.entity.MessageEntity;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MessageRepository extends JpaRepository<MessageEntity, Long> {

    List<MessageEntity> findByChatIdOrderBySentAtAsc(Long chatId);

    List<MessageEntity> findByChatIdOrderBySentAtDesc(Long chatId, Pageable pageable);

    @Query("SELECT m FROM MessageEntity m WHERE m.chat.id = :chatId AND m.id < :beforeId ORDER BY m.sentAt DESC")
    List<MessageEntity> findByChatIdAndIdLessThanOrderBySentAtDesc(
            @Param("chatId") Long chatId,
            @Param("beforeId") Long beforeId,
            Pageable pageable
    );

    Optional<MessageEntity> findFirstByChatIdOrderBySentAtDesc(Long chatId);

    long countByChatId(Long chatId);
}
