/**
 * Configuração centralizada de variáveis de ambiente do Frontend (Vite).
 * Na Vercel, basta configurar a variável de ambiente:
 * VITE_API_URL = https://api.seudominio.com (ou http://ip-do-servidor:8080)
 */

export const getApiBaseUrl = (): string => {
  const envUrl = (import.meta as any).env?.VITE_API_URL as string | undefined;
  if (envUrl && envUrl.trim().length > 0) {
    return envUrl.trim().replace(/\/+$/, "");
  }
  return "http://localhost:8080";
};

export const API_BASE_URL: string = getApiBaseUrl();

/**
 * Converte a URL HTTP base para WebSocket (ws:// ou wss://)
 */
export const getWebSocketUrl = (path: string = "/ws-chat", ticket?: string): string => {
  const wsBase = API_BASE_URL.replace(/^http:/, "ws:").replace(/^https:/, "wss:");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (ticket) {
    return `${wsBase}${cleanPath}?ticket=${encodeURIComponent(ticket)}`;
  }
  return `${wsBase}${cleanPath}`;
};

/**
 * Resolve caminhos de mídia (como avatares do MinIO / backend)
 */
export const resolveMediaUrl = (path?: string | null): string | undefined => {
  if (!path) return undefined;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
};
