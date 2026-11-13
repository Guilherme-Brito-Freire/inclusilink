import { ApiClient } from "./apiClient";
import { UserDataClass } from "../../domain/models/UserDataClass";

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  role: string;
  companyId?: number;
  companyName?: string;
  avatarUrl?: string;
}

export class AuthService {
  public static async login(credentials: { email: string; password: string }): Promise<AuthResponse> {
    const response = await ApiClient.post<AuthResponse>("/auth/login", credentials);
    if (response?.token) {
      ApiClient.setToken(response.token);
    }
    return response;
  }

  public static async register(user: UserDataClass): Promise<AuthResponse> {
    const payload = user.toJSON();
    const response = await ApiClient.post<AuthResponse>("/auth/register", payload);
    if (response?.token) {
      ApiClient.setToken(response.token);
    }
    return response;
  }

  public static async me(options?: RequestInit): Promise<AuthResponse> {
    return ApiClient.get<AuthResponse>("/auth/me", options);
  }

  public static async changePassword(payload: { currentPassword: string; newPassword: string }): Promise<void> {
    return ApiClient.put<void>("/auth/change-password", payload);
  }

  public static logout(): void {
    ApiClient.removeToken();
  }
}
