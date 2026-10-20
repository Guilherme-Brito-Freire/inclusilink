package br.edu.fatec.inclusilink.entity;

import br.edu.fatec.inclusilink.enums.RoleName;
import br.edu.fatec.inclusilink.validation.UserCpf;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Table;
import jakarta.validation.constraints.*;
import lombok.Data;
import org.springframework.data.annotation.Id;

@Entity
@Table(name = "tb_user")
@Data
public class UserEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Username cannot be blank")
    @Size(min=3, max=20, message = "Username must be between 3 and 20 characters")
    @Pattern(regexp = "^\\S+$", message = "Spaces are not allowed")
    private String username;

    @NotBlank(message = "Password cannot be blank")
    @Size(min=8, max=30, message = "Password must be between 8 and 30 characters")
    @Pattern(regexp = "^(?!.*\\s)(?=.*[a-zA-Z])(?=.*\\d)(?=.*[^a-zA-Z0-9]).+$",
            message = "The password must contain at least 1 standard character, 1 special character, and 1 number. " +
                    "And spaces are not allowed")
    private String password;

    @Email(message = "Email is not valid")
    private String email;

    @UserCpf
    private String cpf;

    private RoleName role;

    //TODO: CV + access enum
}
