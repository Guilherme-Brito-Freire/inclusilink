import { ApiClient } from "./apiClient";

export interface JobApplicationResponse {
  id: number;
  jobId: number;
  jobTitle: string;
  jobType?: string;
  disabilityType?: string;
  jobLocation?: string;
  companyId?: number;
  companyName?: string;
  candidateId: number;
  candidateName: string;
  candidateEmail: string;
  candidateCv?: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | string;
  appliedAt: string;
}

export class JobApplicationApiService {
  /**
   * Candidatar-se a uma vaga
   */
  public static async apply(
    jobId: number,
    candidateId?: number,
    status?: string
  ): Promise<JobApplicationResponse> {
    return ApiClient.post<JobApplicationResponse>("/job-applications", {
      jobId,
      candidateId,
      status: status || "PENDING",
    });
  }

  /**
   * Buscar candidaturas do usuário autenticado
   */
  public static async getMyApplications(): Promise<JobApplicationResponse[]> {
    return ApiClient.get<JobApplicationResponse[]>("/job-applications/my");
  }

  /**
   * Listar todos os candidatos inscritos em uma determinada vaga (visão do recrutador/empresa)
   */
  public static async getByJobId(jobId: number): Promise<JobApplicationResponse[]> {
    return ApiClient.get<JobApplicationResponse[]>(`/job-applications/job/${jobId}`);
  }

  /**
   * Listar todas as candidaturas recebidas pelas vagas da empresa
   */
  public static async getByCompanyId(companyId: number): Promise<JobApplicationResponse[]> {
    return ApiClient.get<JobApplicationResponse[]>(`/job-applications/company/${companyId}`);
  }

  /**
   * Atualizar status da candidatura (ex: PENDING, APPROVED, REJECTED)
   */
  public static async updateStatus(
    applicationId: number,
    status: "PENDING" | "APPROVED" | "REJECTED" | string
  ): Promise<JobApplicationResponse> {
    return ApiClient.patch<JobApplicationResponse>(`/job-applications/${applicationId}/status`, {
      status,
    });
  }

  /**
   * Cancelar/excluir candidatura
   */
  public static async delete(applicationId: number): Promise<void> {
    return ApiClient.delete<void>(`/job-applications/${applicationId}`);
  }
}
