package br.edu.fatec.inclusilink.domain.user.dto;

import br.edu.fatec.inclusilink.validation.UserCpf;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserUpdateRequestDto {

    @Size(min = 3, max = 50, message = "Username deve ter entre 3 e 50 caracteres")
    private String username;

    @Email(message = "Email inválido")
    private String email;

    @UserCpf
    private String cpf;

    private String cv;
}
