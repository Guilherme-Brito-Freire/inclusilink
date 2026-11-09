package br.edu.fatec.inclusilink.repository;

import br.edu.fatec.inclusilink.entity.MessageEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MessageRepository extends JpaRepository<MessageEntity, Long> {

    List<MessageEntity> findByChatIdOrderBySentAtAsc(Long chatId);

    Optional<MessageEntity> findFirstByChatIdOrderBySentAtDesc(Long chatId);

    long countByChatId(Long chatId);
}
