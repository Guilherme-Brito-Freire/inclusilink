package br.edu.fatec.inclusilink.repository;

import br.edu.fatec.inclusilink.entity.CompanyEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CompanyRepository extends JpaRepository<CompanyEntity, Long> {

    Optional<CompanyEntity> findByCnpj(String cnpj);

    Optional<CompanyEntity> findByEmail(String email);

    boolean existsByCnpj(String cnpj);

    boolean existsByEmail(String email);
}
