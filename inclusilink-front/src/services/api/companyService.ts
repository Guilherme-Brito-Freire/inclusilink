import { ApiClient } from "./apiClient";
import { CompanyDataClass } from "../../domain/models/CompanyDataClass";

export interface CompanyUserSummary {
  id: number;
  username: string;
  email: string;
  role: string;
}

export interface CompanyResponse {
  id: number;
  name: string;
  email: string;
  cnpj: string;
  totalEmployees: number;
  employees: CompanyUserSummary[];
}

export class CompanyApiService {
  public static async create(company: CompanyDataClass | { name: string; email: string; cnpj: string }): Promise<CompanyResponse> {
    const payload = company instanceof CompanyDataClass ? company.toJSON() : company;
    return ApiClient.post<CompanyResponse>("/companies", payload);
  }

  public static async getAll(): Promise<CompanyResponse[]> {
    return ApiClient.get<CompanyResponse[]>("/companies");
  }

  public static async getById(id: number): Promise<CompanyResponse> {
    return ApiClient.get<CompanyResponse>(`/companies/${id}`);
  }

  public static async update(id: number, company: CompanyDataClass | { name: string; email: string; cnpj: string }): Promise<CompanyResponse> {
    const payload = company instanceof CompanyDataClass ? company.toJSON() : company;
    return ApiClient.put<CompanyResponse>(`/companies/${id}`, payload);
  }

  public static async delete(id: number): Promise<void> {
    return ApiClient.delete<void>(`/companies/${id}`);
  }

  public static async getEmployees(companyId: number): Promise<CompanyUserSummary[]> {
    return ApiClient.get<CompanyUserSummary[]>(`/companies/${companyId}/users`);
  }

  public static async linkUser(companyId: number, userId: number): Promise<CompanyResponse> {
    return ApiClient.post<CompanyResponse>(`/companies/${companyId}/users/${userId}`);
  }

  public static async linkUserByEmail(companyId: number, email: string): Promise<CompanyResponse> {
    return ApiClient.post<CompanyResponse>(`/companies/${companyId}/users?email=${encodeURIComponent(email)}`);
  }

  public static async unlinkUser(companyId: number, userId: number): Promise<CompanyResponse> {
    return ApiClient.delete<CompanyResponse>(`/companies/${companyId}/users/${userId}`);
  }

  public static async getCompanyJobs(companyId: number): Promise<any[]> {
    return ApiClient.get<any[]>(`/jobs/company/${companyId}`);
  }
}
