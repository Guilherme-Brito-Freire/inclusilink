package br.edu.fatec.inclusilink.domain.auth;

import br.edu.fatec.inclusilink.config.security.UserDetailsImpl;
import br.edu.fatec.inclusilink.domain.auth.dto.AuthResponseDto;
import br.edu.fatec.inclusilink.domain.auth.dto.ChangePasswordRequestDto;
import br.edu.fatec.inclusilink.domain.auth.dto.LoginRequestDto;
import br.edu.fatec.inclusilink.domain.auth.dto.RegisterRequestDto;
import br.edu.fatec.inclusilink.domain.auth.dto.UserResponseDto;
import br.edu.fatec.inclusilink.domain.user.UserService;
import br.edu.fatec.inclusilink.entity.CompanyEntity;
import br.edu.fatec.inclusilink.entity.UserEntity;
import br.edu.fatec.inclusilink.enums.RoleName;
import br.edu.fatec.inclusilink.exception.BadRequestException;
import br.edu.fatec.inclusilink.exception.ConflictException;
import br.edu.fatec.inclusilink.exception.NotFoundException;
import br.edu.fatec.inclusilink.repository.CompanyRepository;
import br.edu.fatec.inclusilink.repository.UserRepository;
import br.edu.fatec.inclusilink.service.JwtTokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;

    public AuthResponseDto login(LoginRequestDto request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        String token = jwtTokenService.generateToken(userDetails);
        UserEntity user = userDetails.getUser();
        CompanyEntity company = user.getCompany();

        return AuthResponseDto.builder()
                .token(token)
                .type("Bearer")
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole())
                .companyId(company != null ? company.getId() : null)
                .companyName(company != null ? company.getName() : null)
                .avatarUrl(UserService.buildAvatarUrl(user))
                .build();
    }

    public AuthResponseDto register(RegisterRequestDto request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new ConflictException("E-mail já cadastrado");
        }

        CompanyEntity company = null;
        if (request.getCompanyId() != null) {
            company = companyRepository.findById(request.getCompanyId())
                    .orElseThrow(() -> new NotFoundException("Empresa", request.getCompanyId()));
        }

        RoleName role = request.getRole() != null ? request.getRole() : RoleName.ROLE_CUSTOMER;
        if (company != null) {
            role = RoleName.ROLE_COMPANY;
        }

        UserEntity user = UserEntity.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .cpf(request.getCpf())
                .role(role)
                .company(company)
                .avatarUrl(null)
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
                .companyId(company != null ? company.getId() : null)
                .companyName(company != null ? company.getName() : null)
                .avatarUrl(UserService.buildAvatarUrl(saved))
                .build();
    }

    public UserResponseDto getProfile(String email) {
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Usuário não encontrado"));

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
                .avatarUrl(UserService.buildAvatarUrl(user))
                .build();
    }

    public void changePassword(String email, ChangePasswordRequestDto request) {
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Usuário não encontrado com e-mail: " + email));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("A senha atual informada está incorreta.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }
}
