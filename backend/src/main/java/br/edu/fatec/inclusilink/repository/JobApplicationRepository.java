package br.edu.fatec.inclusilink.repository;

import br.edu.fatec.inclusilink.entity.JobApplicationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplicationEntity, Long> {

    List<JobApplicationEntity> findAllByOrderByAppliedAtDesc();

    List<JobApplicationEntity> findByJobIdOrderByAppliedAtDesc(Long jobId);

    List<JobApplicationEntity> findByCandidateIdOrderByAppliedAtDesc(Long candidateId);

    List<JobApplicationEntity> findByJobCompanyIdOrderByAppliedAtDesc(Long companyId);

    Optional<JobApplicationEntity> findByJobIdAndCandidateId(Long jobId, Long candidateId);

    boolean existsByJobIdAndCandidateId(Long jobId, Long candidateId);
}
