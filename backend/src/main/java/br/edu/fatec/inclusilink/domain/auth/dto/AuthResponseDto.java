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
public class AuthResponseDto {
    private String token;
    private String type;
    private Long id;
    private String username;
    private String email;
    private RoleName role;
    private Long companyId;
    private String companyName;
    private String avatarUrl;
}
