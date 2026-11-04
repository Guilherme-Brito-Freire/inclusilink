package br.edu.fatec.inclusilink.domain.company.dto;

import br.edu.fatec.inclusilink.enums.RoleName;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompanyUserSummaryDto {
    private Long id;
    private String username;
    private String email;
    private RoleName role;
}
