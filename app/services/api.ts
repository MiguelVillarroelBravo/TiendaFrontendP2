import {
  AuthResponse,
  BoletaCreatePayload,
  BoletaDto,
  BoletaEstadoPayload,
  CategoriaDto,
  CategoriaPayload,
  ErrorResponseDto,
  EstadoBoleta,
  LoginPayload,
  ProductoDto,
  ProductoFiltros,
  ProductoPayload,
  RegisterPayload,
  UsuarioAuth,
  UsuarioCreatePayload,
  UsuarioDto,
  UsuarioUpdatePayload,
} from '../types/api';

export const AUTH_TOKEN_KEY = 'norbert_auth_token';

const RAW_API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'https://tiendabackendp3.onrender.com';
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

export const categoriasApi = {
  listar(soloActivas?: boolean): Promise<CategoriaDto[]> {
    const params = new URLSearchParams();
    if (soloActivas !== undefined) {
      params.set('soloActivas', String(soloActivas));
    }
    const query = params.toString();
    return apiFetch<CategoriaDto[]>(
      `/api/v1/categorias${query ? `?${query}` : ''}`,
      {
        method: 'GET',
        skipAuth: true,
      }
    );
  },

  obtenerPorId(id: number): Promise<CategoriaDto> {
    return apiFetch<CategoriaDto>(`/api/v1/categorias/${id}`, {
      method: 'GET',
      skipAuth: true,
    });
  },

  crear(payload: CategoriaPayload): Promise<CategoriaDto> {
    return apiFetch<CategoriaDto>('/api/v1/categorias', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  actualizar(id: number, payload: CategoriaPayload): Promise<CategoriaDto> {
    return apiFetch<CategoriaDto>(`/api/v1/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  eliminar(id: number): Promise<void> {
    return apiFetch<void>(`/api/v1/categorias/${id}`, {
      method: 'DELETE',
    });
  },
};

export const productosApi = {
  listar(filtros?: ProductoFiltros): Promise<ProductoDto[]> {
    const params = new URLSearchParams();
    if (filtros?.categoriaId !== undefined) {
      params.set('categoriaId', String(filtros.categoriaId));
    }
    if (filtros?.buscar !== undefined && filtros.buscar.trim() !== '') {
      params.set('buscar', filtros.buscar.trim());
    }
    if (filtros?.soloActivos !== undefined) {
      params.set('soloActivos', String(filtros.soloActivos));
    }
    const query = params.toString();
    return apiFetch<ProductoDto[]>(
      `/api/v1/productos${query ? `?${query}` : ''}`,
      {
        method: 'GET',
        skipAuth: true,
      }
    );
  },

  obtenerPorId(id: number): Promise<ProductoDto> {
    return apiFetch<ProductoDto>(`/api/v1/productos/${id}`, {
      method: 'GET',
      skipAuth: true,
    });
  },

  crear(payload: ProductoPayload): Promise<ProductoDto> {
    return apiFetch<ProductoDto>('/api/v1/productos', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  actualizar(id: number, payload: ProductoPayload): Promise<ProductoDto> {
    return apiFetch<ProductoDto>(`/api/v1/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  eliminar(id: number): Promise<void> {
    return apiFetch<void>(`/api/v1/productos/${id}`, {
      method: 'DELETE',
    });
  },
};

export const boletasApi = {
  crear(payload: BoletaCreatePayload): Promise<BoletaDto> {
    return apiFetch<BoletaDto>('/api/v1/boletas', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  listarMisBoletas(): Promise<BoletaDto[]> {
    return apiFetch<BoletaDto[]>('/api/v1/boletas/mis-boletas', {
      method: 'GET',
    });
  },

  listarTodas(estado?: EstadoBoleta): Promise<BoletaDto[]> {
    const params = new URLSearchParams();
    if (estado) {
      params.set('estado', estado);
    }
    const query = params.toString();
    return apiFetch<BoletaDto[]>(
      `/api/v1/boletas${query ? `?${query}` : ''}`,
      {
        method: 'GET',
      }
    );
  },

  obtenerPorId(id: number): Promise<BoletaDto> {
    return apiFetch<BoletaDto>(`/api/v1/boletas/${id}`, {
      method: 'GET',
    });
  },

  actualizarEstado(id: number, estado: EstadoBoleta): Promise<BoletaDto> {
    const payload: BoletaEstadoPayload = { estado };
    return apiFetch<BoletaDto>(`/api/v1/boletas/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  eliminar(id: number): Promise<void> {
    return apiFetch<void>(`/api/v1/boletas/${id}`, {
      method: 'DELETE',
    });
  },
};

export const usuariosApi = {
  listar(): Promise<UsuarioDto[]> {
    return apiFetch<UsuarioDto[]>('/api/v1/usuarios', {
      method: 'GET',
    });
  },

  obtenerPorId(id: number): Promise<UsuarioDto> {
    return apiFetch<UsuarioDto>(`/api/v1/usuarios/${id}`, {
      method: 'GET',
    });
  },

  crear(payload: UsuarioCreatePayload): Promise<UsuarioDto> {
    return apiFetch<UsuarioDto>('/api/v1/usuarios', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  actualizar(id: number, payload: UsuarioUpdatePayload): Promise<UsuarioDto> {
    return apiFetch<UsuarioDto>(`/api/v1/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  eliminar(id: number): Promise<void> {
    return apiFetch<void>(`/api/v1/usuarios/${id}`, {
      method: 'DELETE',
    });
  },
};
