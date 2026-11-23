import { API_BASE_URL } from "../../config/env";

export class HttpError extends Error {
  public readonly status: number;
  public readonly data: unknown;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.data = data;
    Object.setPrototypeOf(this, HttpError.prototype);
  }
}

type TokenListener = (token: string | null) => void;
type ExpirationListener = () => void;

export class HttpClient {
  private static instance: HttpClient | null = null;
  private readonly baseUrl: string;
  private token: string | null = null;
  private readonly tokenKey = "inclusilink_token";

  private tokenListeners: Set<TokenListener> = new Set();
  private expirationListeners: Set<ExpirationListener> = new Set();

  private constructor() {
    this.baseUrl = API_BASE_URL;
    this.token = this.loadTokenFromStorage();

    // Se o token já carregou expirado, limpa-o imediatamente
    if (this.token && this.isTokenExpired(this.token)) {
      this.clearToken();
    }
  }

  /**
   * Obtém a instância Singleton do cliente HTTP
   */
  public static getInstance(): HttpClient {
    if (!HttpClient.instance) {
      HttpClient.instance = new HttpClient();
    }
    return HttpClient.instance;
  }

  private loadTokenFromStorage(): string | null {
    try {
      return localStorage.getItem(this.tokenKey);
    } catch {
      return null;
    }
  }

  /**
   * Retorna o token atual semeado na Singleton
   */
  public getToken(): string | null {
    if (this.token && this.isTokenExpired(this.token)) {
      this.handleTokenExpiration();
      return null;
    }
    return this.token;
  }

  /**
   * Semeia um novo token JWT por toda a aplicação
   */
  public setToken(newToken: string): void {
    this.token = newToken;
    try {
      localStorage.setItem(this.tokenKey, newToken);
    } catch {
      // Ignora erro em ambientes restritos
    }
    this.notifyTokenListeners();
  }

  /**
   * Remove o token da memória e do storage
   */
  public clearToken(): void {
    this.token = null;
    try {
      localStorage.removeItem(this.tokenKey);
    } catch {
      // Ignora
    }
    this.notifyTokenListeners();
  }

  /**
   * Verifica se o token JWT está expirado com base na claim 'exp'
   */
  public isTokenExpired(jwtToken?: string | null): boolean {
    const targetToken = jwtToken || this.token;
    if (!targetToken) return true;

    try {
      const parts = targetToken.split(".");
      if (parts.length !== 3) return true;

      const payloadBase64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const decodedJson = atob(payloadBase64);
      const payload = JSON.parse(decodedJson);

      if (!payload.exp) return false;

      // exp está em segundos, Date.now() em milissegundos
      const expirationDate = payload.exp * 1000;
      return Date.now() >= expirationDate;
    } catch {
      // Se não conseguiu decodificar, assume inválido/expirado
      return true;
    }
  }

  /**
   * Trata a expiração do token: limpa dados e notifica ouvintes para redirecionamento
   */
  public handleTokenExpiration(): void {
    this.clearToken();
    this.notifyExpirationListeners();

    // Dispara evento global no window para qualquer parte da aplicação ouvir
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("inclusilink:auth-expired", {
          detail: { message: "Sua sessão expirou. Por favor, faça login novamente." },
        })
      );
    }
  }

  /**
   * Registra listener para mudanças de token
   */
  public onTokenChange(listener: TokenListener): () => void {
    this.tokenListeners.add(listener);
    return () => this.tokenListeners.delete(listener);
  }

  /**
   * Registra listener para expiração de token (redirecionamento ao login)
   */
  public onTokenExpired(listener: ExpirationListener): () => void {
    this.expirationListeners.add(listener);
    return () => this.expirationListeners.delete(listener);
  }

  private notifyTokenListeners(): void {
    for (const listener of this.tokenListeners) {
      try {
        listener(this.token);
      } catch (err) {
        console.error("Erro no token listener:", err);
      }
    }
  }

  private notifyExpirationListeners(): void {
    for (const listener of this.expirationListeners) {
      try {
        listener();
      } catch (err) {
        console.error("Erro no expiration listener:", err);
      }
    }
  }

  /**
   * Executa uma requisição HTTP via fetch com headers Bearer e tratamento de expiração
   */
  public async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const activeToken = this.getToken();

    const isFormData = options.body instanceof FormData;
    const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const headers: Record<string, string> = {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      Accept: "application/json",
      "X-Timezone": userTimezone,
      ...(options.headers as Record<string, string>),
    };

    if (isFormData) {
      delete headers["Content-Type"];
    }

    if (activeToken) {
      headers["Authorization"] = `Bearer ${activeToken}`;
    }

    const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const url = `${this.baseUrl}${cleanEndpoint}`;

    if (options.signal?.aborted) {
      throw new DOMException("The user aborted a request.", "AbortError");
    }

    let response: Response;
    try {
      response = await fetch(url, {
        ...options,
        headers,
      });
    } catch (networkError: any) {
      if (networkError?.name === "AbortError" || options.signal?.aborted) {
        throw networkError;
      }
      throw new HttpError(0, `Falha de conexão com o servidor: ${networkError?.message || networkError}`);
    }

    // Se o backend retornar 401 Unauthorized, o token é inválido ou expirou
    if (response.status === 401) {
      this.handleTokenExpiration();
      throw new HttpError(401, "Sessão expirada ou não autorizada. Faça login novamente.");
    }

    if (response.status === 204) {
      return {} as T;
    }

    const text = await response.text();
    let data: any = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    if (!response.ok) {
      const message =
        (data && typeof data === "object" && (data.message || data.error)) ||
        `Erro ${response.status}: ${response.statusText}`;
      throw new HttpError(response.status, message, data);
    }

    return data as T;
  }

  private prepareBody(body?: unknown): BodyInit | undefined {
    if (body === undefined || body === null) {
      return undefined;
    }
    if (
      body instanceof FormData ||
      body instanceof Blob ||
      body instanceof ArrayBuffer ||
      typeof body === "string"
    ) {
      return body as BodyInit;
    }
    return JSON.stringify(body);
  }

  public get<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  }

  public post<T>(endpoint: string, body?: unknown, options: RequestInit = {}): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: this.prepareBody(body),
    });
  }

  public put<T>(endpoint: string, body?: unknown, options: RequestInit = {}): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: this.prepareBody(body),
    });
  }

  public patch<T>(endpoint: string, body?: unknown, options: RequestInit = {}): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: this.prepareBody(body),
    });
  }

  public delete<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "DELETE" });
  }
}

// Exporta a instância padrão para importação conveniente
export const httpClient = HttpClient.getInstance();
