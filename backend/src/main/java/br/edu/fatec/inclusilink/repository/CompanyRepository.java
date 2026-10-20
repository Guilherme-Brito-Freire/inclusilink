package br.edu.fatec.inclusilink.repository;

import br.edu.fatec.inclusilink.entity.CompanyEntity;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CompanyRepository extends CrudRepository<CompanyEntity,Long> {
}
