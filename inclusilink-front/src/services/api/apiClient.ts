import { HttpClient, HttpError } from "../http/HttpClient";

export { HttpError as ApiError };

/**
 * ApiClient legado adaptado para a nova Singleton HttpClient
 */
export class ApiClient {
  public static getToken(): string | null {
    return HttpClient.getInstance().getToken();
  }

  public static setToken(token: string): void {
    HttpClient.getInstance().setToken(token);
  }

  public static removeToken(): void {
    HttpClient.getInstance().clearToken();
  }

  public static request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return HttpClient.getInstance().request<T>(endpoint, options);
  }

  public static get<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return HttpClient.getInstance().get<T>(endpoint, options);
  }

  public static post<T>(endpoint: string, body?: unknown, options?: RequestInit): Promise<T> {
    return HttpClient.getInstance().post<T>(endpoint, body, options);
  }

  public static put<T>(endpoint: string, body?: unknown, options?: RequestInit): Promise<T> {
    return HttpClient.getInstance().put<T>(endpoint, body, options);
  }

  public static patch<T>(endpoint: string, body?: unknown, options?: RequestInit): Promise<T> {
    return HttpClient.getInstance().patch<T>(endpoint, body, options);
  }

  public static delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return HttpClient.getInstance().delete<T>(endpoint, options);
  }
}
