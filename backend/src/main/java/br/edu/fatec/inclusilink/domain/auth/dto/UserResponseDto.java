package br.edu.fatec.inclusilink.domain.auth.dto;

import br.edu.fatec.inclusilink.enums.RoleName;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponseDto {
    private Long id;
    private String username;
    private String email;
    private String cpf;
    private RoleName role;
    private Long companyId;
    private String companyName;
    private String cv;
    private String avatarUrl;
}
