package br.edu.fatec.inclusilink.entity;

import br.edu.fatec.inclusilink.enums.RoleName;
import br.edu.fatec.inclusilink.validation.UserCpf;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

@Entity
@Table(name = "tb_user")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Username cannot be blank")
    @Size(min = 3, max = 50, message = "Username must be between 3 and 50 characters")
    private String username;

    @NotBlank(message = "Password cannot be blank")
    @Column(nullable = false)
    private String password;

    @NotBlank(message = "Email cannot be blank")
    @Email(message = "Email is not valid")
    @Column(nullable = false, unique = true)
    private String email;

    @UserCpf
    private String cpf;

    @Enumerated(EnumType.STRING)
    private RoleName role;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = true)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private CompanyEntity company;

    @Column(columnDefinition = "TEXT")
    private String cv;

    @Column(name = "avatar_url")
    private String avatarUrl;
}
