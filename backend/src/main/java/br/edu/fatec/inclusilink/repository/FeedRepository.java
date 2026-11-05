package br.edu.fatec.inclusilink.repository;

import br.edu.fatec.inclusilink.entity.FeedEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FeedRepository extends JpaRepository<FeedEntity, Long> {

    Optional<FeedEntity> findByUserId(Long userId);

    boolean existsByUserId(Long userId);
}
