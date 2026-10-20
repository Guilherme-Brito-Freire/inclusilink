package br.edu.fatec.inclusilink.repository;

import br.edu.fatec.inclusilink.entity.UserEntity;
import org.springframework.data.repository.CrudRepository;

public interface UserRepository extends CrudRepository<UserEntity,Long> {
}
