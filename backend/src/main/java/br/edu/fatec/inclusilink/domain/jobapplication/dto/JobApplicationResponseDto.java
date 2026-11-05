package br.edu.fatec.inclusilink.domain.jobapplication.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobApplicationResponseDto {

    private Long id;
    private Long jobId;
    private String jobTitle;
    private String jobType;
    private String disabilityType;
    private String jobLocation;
    private Long companyId;
    private String companyName;
    private Long candidateId;
    private String candidateName;
    private String candidateEmail;
    private String candidateCv;
    private String status;
    private LocalDateTime appliedAt;
}
