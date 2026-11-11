package br.edu.fatec.inclusilink.domain.user;

import br.edu.fatec.inclusilink.domain.auth.dto.UserResponseDto;
import br.edu.fatec.inclusilink.entity.CompanyEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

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

    private UserResponseDto toResponseDto(UserEntity user) {
        CompanyEntity company = user.getCompany();
        return UserResponseDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .cpf(user.getCpf())
                .role(user.getRole())
                .companyId(company != null ? company.getId() : null)
                .companyName(company != null ? company.getName() : null)
                .cv(user.getCv())
                .build();
    }
}
