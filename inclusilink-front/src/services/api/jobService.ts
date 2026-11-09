import { ApiClient } from "./apiClient";
import { JobDataClass } from "../../domain/models/JobDataClass";

export class JobApiService {
  public static async getAll(search?: string, workModel?: string, options?: RequestInit): Promise<any[]> {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (workModel) params.append("workModel", workModel);
    const query = params.toString() ? `?${params.toString()}` : "";
    return ApiClient.get<any[]>(`/jobs${query}`, options);
  }

  public static async getById(id: number): Promise<any> {
    return ApiClient.get<any>(`/jobs/${id}`);
  }

  public static async create(job: JobDataClass): Promise<any> {
    return ApiClient.post<any>("/jobs", job.toJSON());
  }

  public static async update(id: number, job: JobDataClass): Promise<any> {
    return ApiClient.put<any>(`/jobs/${id}`, job.toJSON());
  }

  public static async delete(id: number): Promise<void> {
    return ApiClient.delete<void>(`/jobs/${id}`);
  }
}
