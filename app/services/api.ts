import {
  AuthResponse,
  ErrorResponseDto,
  LoginPayload,
  RegisterPayload,
  UsuarioAuth,
} from '../types/api';

export const AUTH_TOKEN_KEY = 'norbert_auth_token';

const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  error: string;
  validationErrors?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    error: string,
    validationErrors?: Record<string, string>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.error = error;
    this.validationErrors = validationErrors;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export interface ApiFetchOptions extends RequestInit {
  token?: string | null;
  skipAuth?: boolean;
}

function normalizeHeaders(input?: HeadersInit): Record<string, string> {
  const result: Record<string, string> = {};
  if (!input) return result;

  if (typeof Headers !== 'undefined' && input instanceof Headers) {
    input.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }

  if (Array.isArray(input)) {
    for (const [key, value] of input) {
      result[key] = value;
    }
    return result;
  }

  for (const [key, value] of Object.entries(input)) {
    if (value !== undefined) {
      result[key] = String(value);
    }
  }
  return result;
}

function hasHeader(headers: Record<string, string>, name: string): boolean {
  const lower = name.toLowerCase();
  return Object.keys(headers).some((key) => key.toLowerCase() === lower);
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { token, skipAuth = false, headers: rawHeaders, ...restOptions } = options;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  const headers = normalizeHeaders(rawHeaders);

  const isFormData =
    typeof FormData !== 'undefined' && restOptions.body instanceof FormData;

  if (restOptions.body !== undefined && !isFormData && !hasHeader(headers, 'Content-Type')) {
    headers['Content-Type'] = 'application/json';
  }

  if (!skipAuth && !hasHeader(headers, 'Authorization')) {
    const resolvedToken =
      token !== undefined
        ? token
        : typeof window !== 'undefined'
          ? window.localStorage.getItem(AUTH_TOKEN_KEY)
          : null;

    if (resolvedToken) {
      headers['Authorization'] = `Bearer ${resolvedToken}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...restOptions,
      headers,
    });
  } catch {
    throw new ApiError(
      'No se pudo conectar con el servidor',
      0,
      'NetworkError'
    );
  }

  if (!response.ok) {
    let errorBody: Partial<ErrorResponseDto> | null = null;
    try {
      errorBody = (await response.json()) as Partial<ErrorResponseDto>;
    } catch {
      errorBody = null;
    }

    const status = errorBody?.status ?? response.status;
    const errorName = errorBody?.error || response.statusText || 'Error';
    const message =
      errorBody?.message ||
      errorBody?.error ||
      response.statusText ||
      `Error HTTP ${status}`;

    throw new ApiError(message, status, errorName, errorBody?.validationErrors);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const authApi = {
  login(payload: LoginPayload): Promise<AuthResponse> {
    return apiFetch<AuthResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    });
  },

  register(payload: RegisterPayload): Promise<AuthResponse> {
    return apiFetch<AuthResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true,
    });
  },

  me(token?: string | null): Promise<UsuarioAuth> {
    return apiFetch<UsuarioAuth>('/api/v1/auth/me', {
      method: 'GET',
      token,
    });
  },

  refresh(token?: string | null): Promise<AuthResponse> {
    return apiFetch<AuthResponse>('/api/v1/auth/refresh', {
      method: 'POST',
      token,
    });
  },
};
