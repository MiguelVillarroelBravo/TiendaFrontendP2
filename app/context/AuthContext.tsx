'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ApiError, AUTH_TOKEN_KEY, authApi } from '../services/api';
import {
  AuthResponse,
  RegisterPayload,
  Rol,
  UsuarioAuth,
} from '../types/api';

export { AUTH_TOKEN_KEY };
export const AUTH_USER_KEY = 'norbert_auth_user';

export interface AuthContextValue {
  user: UsuarioAuth | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (correo: string, contrasena: string) => Promise<AuthResponse>;
  register: (payload: RegisterPayload) => Promise<AuthResponse>;
  refreshSession: () => Promise<AuthResponse | null>;
  logout: () => void;
  hasRole: (...roles: Rol[]) => boolean;
}

const DEFAULT_AUTH_CONTEXT: AuthContextValue = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  login: async () => {
    throw new Error('AuthProvider no está montado');
  },
  register: async () => {
    throw new Error('AuthProvider no está montado');
  },
  refreshSession: async () => null,
  logout: () => {},
  hasRole: () => false,
};

export const AuthContext = createContext<AuthContextValue>(DEFAULT_AUTH_CONTEXT);

function parseStoredUser(raw: string | null): UsuarioAuth | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as UsuarioAuth;
    if (parsed && typeof parsed.id === 'number' && typeof parsed.rol === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UsuarioAuth | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const clearSessionStorage = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
      window.localStorage.removeItem(AUTH_USER_KEY);
    }
  }, []);

  const persistSession = useCallback((nextToken: string, nextUser: UsuarioAuth) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
      window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
    }
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    clearSessionStorage();
    setToken(null);
    setUser(null);
  }, [clearSessionStorage]);

  useEffect(() => {
    let active = true;

    async function hydrateAndValidate() {
      if (typeof window === 'undefined') {
        if (active) setIsLoading(false);
        return;
      }

      const storedToken = window.localStorage.getItem(AUTH_TOKEN_KEY);
      const storedUser = parseStoredUser(window.localStorage.getItem(AUTH_USER_KEY));

      if (!storedToken) {
        if (window.localStorage.getItem(AUTH_USER_KEY)) {
          window.localStorage.removeItem(AUTH_USER_KEY);
        }
        if (active) {
          setToken(null);
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      // Hidratación inicial para evitar parpadeo ante recarga (F5)
      if (active) {
        setToken(storedToken);
        if (storedUser) {
          setUser(storedUser);
        }
      }

      try {
        const validatedUser = await authApi.me(storedToken);
        if (active) {
          window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(validatedUser));
          setUser(validatedUser);
        }
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          clearSessionStorage();
          if (active) {
            setToken(null);
            setUser(null);
          }
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    hydrateAndValidate();

    return () => {
      active = false;
    };
  }, [clearSessionStorage]);

  const login = useCallback(
    async (correo: string, contrasena: string): Promise<AuthResponse> => {
      const response = await authApi.login({ correo, contrasena });
      persistSession(response.token, response.usuario);
      setIsLoading(false);
      return response;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthResponse> => {
      const response = await authApi.register(payload);
      persistSession(response.token, response.usuario);
      setIsLoading(false);
      return response;
    },
    [persistSession]
  );

  const refreshSession = useCallback(async (): Promise<AuthResponse | null> => {
    const activeToken =
      token ??
      (typeof window !== 'undefined'
        ? window.localStorage.getItem(AUTH_TOKEN_KEY)
        : null);

    if (!activeToken) {
      return null;
    }

    try {
      const response = await authApi.refresh(activeToken);
      persistSession(response.token, response.usuario);
      return response;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        logout();
      }
      throw err;
    }
  }, [token, persistSession, logout]);

  const hasRole = useCallback(
    (...roles: Rol[]): boolean => Boolean(user && roles.includes(user.rol)),
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isLoading,
      login,
      register,
      refreshSession,
      logout,
      hasRole,
    }),
    [user, token, isLoading, login, register, refreshSession, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
