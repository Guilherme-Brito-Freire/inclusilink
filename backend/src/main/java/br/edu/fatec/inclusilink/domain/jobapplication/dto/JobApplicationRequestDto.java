package br.edu.fatec.inclusilink.domain.jobapplication.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobApplicationRequestDto {

    @NotNull(message = "O ID da vaga é obrigatório")
    private Long jobId;

    private Long candidateId;

    private String status;
}
