package br.edu.fatec.inclusilink.domain.job.dto;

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
public class JobResponseDto {
    private Long id;
    private String name;
    private String type;
    private String disabilityType;
    private String workModel;
    private String salaryRange;
    private String location;
    private String address;
    private Double latitude;
    private Double longitude;
    private String fullDescription;
    private LocalDate startDate;
    private LocalDate expirationDate;
    private Long companyId;
    private String companyName;
    private String companyCnpj;

    @Builder.Default
    private List<String> requirements = new ArrayList<>();

    @Builder.Default
    private List<String> benefits = new ArrayList<>();

    @Builder.Default
    private List<String> accessibilityBadges = new ArrayList<>();

    private int applicationCount;
}
