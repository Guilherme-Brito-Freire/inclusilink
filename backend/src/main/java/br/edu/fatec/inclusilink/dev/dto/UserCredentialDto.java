package br.edu.fatec.inclusilink.dev.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserCredentialDto {
    private String email;
    private String password;
    private String username;
    private String role;
    private String description;
}
