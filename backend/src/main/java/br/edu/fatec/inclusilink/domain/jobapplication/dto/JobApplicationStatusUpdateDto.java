package br.edu.fatec.inclusilink.domain.jobapplication.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobApplicationStatusUpdateDto {

    @NotBlank(message = "O status da candidatura é obrigatório")
    private String status;
}
