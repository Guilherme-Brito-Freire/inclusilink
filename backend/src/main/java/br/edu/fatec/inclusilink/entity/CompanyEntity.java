package br.edu.fatec.inclusilink.entity;

import br.edu.fatec.inclusilink.validation.CompanyCnpj;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Table;
import jakarta.validation.constraints.*;
import lombok.Data;
import org.springframework.data.annotation.Id;

@Entity
@Table(name = "tb_company")
@Data
public class CompanyEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Username cannot be blank")
    @Size(min=3, max=20, message = "name must be between 3 and 20 characters")
    @Pattern(regexp = "^\\S+$", message = "Spaces are not allowed")
    private String name;

    @Email(message = "Email is not valid")
    private String email;

    @CompanyCnpj
    private String cnpj;

    //TODO: access
}
