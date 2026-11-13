import { ApiClient } from "./apiClient";

export interface UserProfileResponse {
  id: number;
  username: string;
  email: string;
  cpf?: string;
  role: string;
  companyId?: number;
  companyName?: string;
  cv?: string;
  avatarUrl?: string;
}

export interface UserUpdateRequest {
  username?: string;
  email?: string;
  cpf?: string;
  cv?: string;
}

export class UserApiService {
  public static async getById(id: number): Promise<UserProfileResponse> {
    return ApiClient.get<UserProfileResponse>(`/users/${id}`);
  }

  public static async getAll(search?: string): Promise<UserProfileResponse[]> {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    return ApiClient.get<UserProfileResponse[]>(`/users${query}`);
  }

  public static async update(id: number, data: UserUpdateRequest): Promise<UserProfileResponse> {
    return ApiClient.put<UserProfileResponse>(`/users/${id}`, data);
  }

  public static async uploadAvatar(id: number, file: File): Promise<UserProfileResponse> {
    const formData = new FormData();
    formData.append("file", file);
    return ApiClient.patch<UserProfileResponse>(`/users/${id}/avatar`, formData);
  }

  public static async deleteAvatar(id: number): Promise<UserProfileResponse> {
    return ApiClient.delete<UserProfileResponse>(`/users/${id}/avatar`);
  }
}
