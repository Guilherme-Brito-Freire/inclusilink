package br.edu.fatec.inclusilink.domain.job.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobRequestDto {

    @NotBlank(message = "O título da vaga é obrigatório")
    @Size(min = 2, max = 100, message = "O título deve ter entre 2 e 100 caracteres")
    private String name;

    @NotBlank(message = "O tipo de contratação é obrigatório")
    @Size(min = 2, max = 50, message = "O tipo de contratação deve ter entre 2 e 50 caracteres")
    private String type;

    @NotBlank(message = "O tipo de deficiência ou inclusão é obrigatório")
    @Size(min = 2, max = 100, message = "O tipo de deficiência deve ter entre 2 e 100 caracteres")
    private String disabilityType;

    @NotBlank(message = "A modalidade de trabalho é obrigatória (Presencial, Híbrido, Remoto)")
    private String workModel;

    @NotBlank(message = "A faixa salarial é obrigatória")
    private String salaryRange;

    @NotBlank(message = "A localização da vaga é obrigatória")
    private String location;

    @NotBlank(message = "O endereço completo é obrigatório")
    private String address;

    @DecimalMin(value = "-90.0", message = "Latitude mínima é -90.0")
    @DecimalMax(value = "90.0", message = "Latitude máxima é 90.0")
    private Double latitude;

    @DecimalMin(value = "-180.0", message = "Longitude mínima é -180.0")
    @DecimalMax(value = "180.0", message = "Longitude máxima é 180.0")
    private Double longitude;

    @NotBlank(message = "A descrição completa da vaga é obrigatória")
    @Size(min = 10, max = 4000, message = "A descrição deve ter entre 10 e 4000 caracteres")
    private String fullDescription;

    private LocalDate startDate;

    private LocalDate expirationDate;

    @NotNull(message = "O ID da empresa anunciante é obrigatório")
    private Long companyId;

    @Builder.Default
    private List<String> requirements = new ArrayList<>();

    @Builder.Default
    private List<String> benefits = new ArrayList<>();

    @Builder.Default
    private List<String> accessibilityBadges = new ArrayList<>();
}
