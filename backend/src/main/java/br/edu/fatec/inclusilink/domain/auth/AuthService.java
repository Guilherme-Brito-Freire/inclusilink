package br.edu.fatec.inclusilink.domain.auth;

import br.edu.fatec.inclusilink.config.security.UserDetailsImpl;
import br.edu.fatec.inclusilink.domain.auth.dto.AuthResponseDto;
import br.edu.fatec.inclusilink.domain.auth.dto.LoginRequestDto;
import br.edu.fatec.inclusilink.domain.auth.dto.RegisterRequestDto;
import br.edu.fatec.inclusilink.domain.auth.dto.UserResponseDto;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.enums.RoleName;
import br.edu.fatec.inclusilink.repository.UserRepository;
import br.edu.fatec.inclusilink.service.JwtTokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;

    public AuthResponseDto login(LoginRequestDto request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        String token = jwtTokenService.generateToken(userDetails);

        return AuthResponseDto.builder()
                .token(token)
                .type("Bearer")
                .id(userDetails.getUser().getId())
                .username(userDetails.getUser().getUsername())
                .email(userDetails.getUser().getEmail())
                .role(userDetails.getUser().getRole())
                .build();
    }

    public AuthResponseDto register(RegisterRequestDto request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        }

        UserEntity user = UserEntity.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .cpf(request.getCpf())
                .role(request.getRole() != null ? request.getRole() : RoleName.ROLE_CUSTOMER)
                .build();

        UserEntity saved = userRepository.save(user);
        UserDetailsImpl userDetails = new UserDetailsImpl(saved);
        String token = jwtTokenService.generateToken(userDetails);

        return AuthResponseDto.builder()
                .token(token)
                .type("Bearer")
                .id(saved.getId())
                .username(saved.getUsername())
                .email(saved.getEmail())
                .role(saved.getRole())
                .build();
    }

    public UserResponseDto getProfile(String email) {
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));

        return UserResponseDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .cpf(user.getCpf())
                .role(user.getRole())
                .build();
    }
}
