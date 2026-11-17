import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { HttpClient } from "../services/http/HttpClient";
import { AuthService, type AuthResponse } from "../services/api/authService";
import { UserDataClass } from "../domain/models/UserDataClass";

export interface CurrentUser {
  id: number;
  username: string;
  email: string;
  role: string;
  companyId?: number;
  companyName?: string;
  avatarUrl?: string;
}

export interface AuthContextType {
  user: CurrentUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<AuthResponse>;
  register: (user: UserDataClass) => Promise<AuthResponse>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => HttpClient.getInstance().getToken());
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentUser = useCallback(async (signal?: AbortSignal) => {
    const currentToken = HttpClient.getInstance().getToken();
    if (!currentToken) {
      if (!signal?.aborted) {
        setUser(null);
        setIsLoading(false);
      }
      return;
    }

    try {
      const userData = await AuthService.me(signal ? { signal } : undefined);
      if (signal?.aborted) return;
      if (userData && userData.id) {
        setUser({
          id: userData.id,
          username: userData.username || "Usuário InclusiLink",
          email: userData.email,
          role: userData.role || "ROLE_CUSTOMER",
          companyId: userData.companyId,
          companyName: userData.companyName,
          avatarUrl: userData.avatarUrl,
        });
      }
    } catch (err: any) {
      if (err?.name === "AbortError" || signal?.aborted) {
        return;
      }
      // Se /auth/me falhar ou token expirar, limpa a sessão
      HttpClient.getInstance().clearToken();
      setUser(null);
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    // Sincroniza listener de token
    const unsubscribeToken = HttpClient.getInstance().onTokenChange((newToken) => {
      if (controller.signal.aborted) return;
      setToken(newToken);
      if (!newToken) {
        setUser(null);
      }
    });

    // Listener para redirecionar se o token expirar
    const unsubscribeExpiration = HttpClient.getInstance().onTokenExpired(() => {
      if (controller.signal.aborted) return;
      setUser(null);
      setToken(null);
    });

    fetchCurrentUser(controller.signal);

    return () => {
      controller.abort();
      unsubscribeToken();
      unsubscribeExpiration();
    };
  }, [fetchCurrentUser]);

  const login = useCallback(async (credentials: { email: string; password: string }): Promise<AuthResponse> => {
    setIsLoading(true);
    try {
      const response = await AuthService.login(credentials);
      if (response && response.token) {
        HttpClient.getInstance().setToken(response.token);
        setUser({
          id: response.id,
          username: response.username,
          email: response.email,
          role: response.role,
          companyId: response.companyId,
          companyName: response.companyName,
        });
      }
      return response;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (userData: UserDataClass): Promise<AuthResponse> => {
    setIsLoading(true);
    try {
      const response = await AuthService.register(userData);
      if (response && response.token) {
        HttpClient.getInstance().setToken(response.token);
        setUser({
          id: response.id,
          username: response.username,
          email: response.email,
          role: response.role,
          companyId: response.companyId,
          companyName: response.companyName,
        });
      }
      return response;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    AuthService.logout();
    HttpClient.getInstance().clearToken();
    setUser(null);
    setToken(null);
  }, []);

  const refreshUser = useCallback(async () => {
    await fetchCurrentUser();
  }, [fetchCurrentUser]);

  const contextValue = useMemo<AuthContextType>(
    () => ({
      user,
      token,
      isAuthenticated: !!token && !!user,
      isLoading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, token, isLoading, login, register, logout, refreshUser]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
};
