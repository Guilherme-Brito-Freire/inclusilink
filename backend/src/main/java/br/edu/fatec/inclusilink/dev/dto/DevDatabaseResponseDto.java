package br.edu.fatec.inclusilink.dev.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DevDatabaseResponseDto {
    private String status;
    private String message;
    private LocalDateTime timestamp;
    private UserCredentialDto adminUser;
    private UserCredentialDto candidateUser;
    private UserCredentialDto companyUser;
    private Map<String, Object> stats;
}
