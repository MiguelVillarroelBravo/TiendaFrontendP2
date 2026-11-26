/// <reference types="jasmine" />
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import {
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  AuthProvider,
  useAuth,
} from '../app/context/AuthContext';
import ProtectedRoute from '../app/components/ProtectedRoute';
import Navbar from '../app/components/Navbar';
import { AuthResponse, Rol, UsuarioAuth } from '../app/types/api';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function makeUser(rol: Rol, overrides: Partial<UsuarioAuth> = {}): UsuarioAuth {
  return {
    id: 10,
    run: '12.345.678-9',
    nombre: `Usuario_${rol}`,
    apellido: 'Prueba',
    correo: `${rol.toLowerCase()}@norbert.cl`,
    direccion: 'Av. Providencia 100',
    rol,
    activo: true,
    ...overrides,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function flushAsync() {
  await Promise.resolve();
  await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
}

async function renderAndSettle(root: Root, element: React.ReactNode) {
  await act(async () => {
    root.render(element);
  });
  await act(async () => {
    await flushAsync();
  });
}

describe('Autenticación, Persistencia (F5), ProtectedRoute y Navbar por Rol', () => {
  let contenedor: HTMLDivElement;
  let root: Root;
  let fetchSpy: jasmine.Spy<typeof window.fetch>;

  beforeEach(() => {
    window.localStorage.clear();
    contenedor = document.createElement('div');
    document.body.appendChild(contenedor);
    root = createRoot(contenedor);
    fetchSpy = spyOn(window, 'fetch');
  });

  afterEach(() => {
    act(() => root.unmount());
    contenedor.remove();
    window.localStorage.clear();
  });

  it('AuthProvider inicia sesión vía login(), persiste token y usuario en localStorage y logout() limpia ambos', async () => {
    const cliente = makeUser('CLIENTE', { nombre: 'Camila' });
    const loginResponse: AuthResponse = {
      token: 'jwt-login-123',
      tipo: 'Bearer',
      expiraEnMs: 3600000,
      usuario: cliente,
    };

    fetchSpy.and.callFake(async () => jsonResponse(loginResponse, 200));

    function AuthConsumer() {
      const { user, isAuthenticated, login, logout } = useAuth();
      return (
        <div>
          <span id="auth-state">{isAuthenticated ? 'autenticado' : 'invitado'}</span>
          <span id="auth-email">{user?.correo ?? ''}</span>
          <button
            id="btn-login"
            type="button"
            onClick={() => {
              void login('cliente@norbert.cl', 'secreta123');
            }}
          >
            Login
          </button>
          <button id="btn-logout" type="button" onClick={logout}>
            Logout
          </button>
        </div>
      );
    }

    await renderAndSettle(
      root,
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    expect(contenedor.querySelector('#auth-state')?.textContent).toBe('invitado');
    expect(fetchSpy).not.toHaveBeenCalled();

    const btnLogin = contenedor.querySelector('#btn-login') as HTMLButtonElement;
    await act(async () => {
      btnLogin.click();
    });
    await act(async () => {
      await flushAsync();
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [loginUrl, loginInit] = fetchSpy.calls.mostRecent().args;
    expect(String(loginUrl)).toMatch(/\/api\/v1\/auth\/login$/);
    expect(loginInit?.method).toBe('POST');

    expect(contenedor.querySelector('#auth-state')?.textContent).toBe('autenticado');
    expect(contenedor.querySelector('#auth-email')?.textContent).toBe(cliente.correo);
    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBe('jwt-login-123');
    expect(JSON.parse(window.localStorage.getItem(AUTH_USER_KEY) || '{}').correo).toBe(
      cliente.correo
    );

    const btnLogout = contenedor.querySelector('#btn-logout') as HTMLButtonElement;
    await act(async () => {
      btnLogout.click();
    });

    expect(contenedor.querySelector('#auth-state')?.textContent).toBe('invitado');
    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    expect(window.localStorage.getItem(AUTH_USER_KEY)).toBeNull();
  });

  it('Persistencia ante recarga (F5): valida token existente contra GET /api/v1/auth/me con Bearer y mantiene sesión activa', async () => {
    const cachedUser = makeUser('VENDEDOR', { nombre: 'Sofía Antigua' });
    const validatedUser = makeUser('VENDEDOR', { nombre: 'Sofía Actualizada' });

    window.localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-f5-valido');
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(cachedUser));

    fetchSpy.and.callFake(async () => jsonResponse(validatedUser, 200));

    function StatusViewer() {
      const { user, isAuthenticated, isLoading } = useAuth();
      return (
        <div>
          <span id="loading">{String(isLoading)}</span>
          <span id="authenticated">{String(isAuthenticated)}</span>
          <span id="user-name">{user?.nombre ?? ''}</span>
          <span id="user-rol">{user?.rol ?? ''}</span>
        </div>
      );
    }

    await renderAndSettle(
      root,
      <AuthProvider>
        <StatusViewer />
      </AuthProvider>
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [meUrl, meInit] = fetchSpy.calls.mostRecent().args;
    expect(String(meUrl)).toMatch(/\/api\/v1\/auth\/me$/);
    expect(meInit?.method).toBe('GET');

    const headers = new Headers(meInit?.headers);
    expect(headers.get('Authorization')).toBe('Bearer jwt-f5-valido');

    expect(contenedor.querySelector('#loading')?.textContent).toBe('false');
    expect(contenedor.querySelector('#authenticated')?.textContent).toBe('true');
    expect(contenedor.querySelector('#user-name')?.textContent).toBe('Sofía Actualizada');
    expect(contenedor.querySelector('#user-rol')?.textContent).toBe('VENDEDOR');
    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBe('jwt-f5-valido');
    expect(JSON.parse(window.localStorage.getItem(AUTH_USER_KEY) || '{}').nombre).toBe(
      'Sofía Actualizada'
    );
  });

  it('Limpieza ante token expirado/inválido: si GET /api/v1/auth/me responde 401 elimina localStorage y pasa a invitado', async () => {
    const cachedUser = makeUser('CLIENTE');
    window.localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-expirado');
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(cachedUser));

    fetchSpy.and.callFake(async () =>
      jsonResponse(
        {
          timestamp: '2026-11-26T18:00:00Z',
          status: 401,
          error: 'Unauthorized',
          message: 'Token expirado o inválido',
          path: '/api/v1/auth/me',
        },
        401
      )
    );

    function StatusViewer() {
      const { user, isAuthenticated, isLoading } = useAuth();
      return (
        <div>
          <span id="loading">{String(isLoading)}</span>
          <span id="authenticated">{String(isAuthenticated)}</span>
          <span id="user-name">{user?.nombre ?? 'ninguno'}</span>
        </div>
      );
    }

    await renderAndSettle(
      root,
      <AuthProvider>
        <StatusViewer />
      </AuthProvider>
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(contenedor.querySelector('#loading')?.textContent).toBe('false');
    expect(contenedor.querySelector('#authenticated')?.textContent).toBe('false');
    expect(contenedor.querySelector('#user-name')?.textContent).toBe('ninguno');
    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    expect(window.localStorage.getItem(AUTH_USER_KEY)).toBeNull();
  });

  it('ProtectedRoute bloquea invitados, deniega acceso (403) a roles no autorizados y permite al rol autorizado', async () => {
    // 1. Invitado
    await renderAndSettle(
      root,
      <AuthProvider>
        <ProtectedRoute allowedRoles={['ADMINISTRADOR']}>
          <div id="contenido-admin">Panel Secreto Admin</div>
        </ProtectedRoute>
      </AuthProvider>
    );

    expect(contenedor.querySelector('#contenido-admin')).toBeNull();
    expect(contenedor.textContent).toContain('Acceso restringido');
    expect(contenedor.querySelector('a[href="/login"]')).not.toBeNull();

    // 2. CLIENTE intentando acceder a ruta de ADMINISTRADOR
    act(() => root.unmount());
    root = createRoot(contenedor);
    const cliente = makeUser('CLIENTE');
    window.localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-cliente');
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(cliente));
    fetchSpy.and.callFake(async () => jsonResponse(cliente, 200));

    await renderAndSettle(
      root,
      <AuthProvider>
        <ProtectedRoute allowedRoles={['ADMINISTRADOR']}>
          <div id="contenido-admin">Panel Secreto Admin</div>
        </ProtectedRoute>
      </AuthProvider>
    );

    expect(contenedor.querySelector('#contenido-admin')).toBeNull();
    expect(contenedor.textContent).toContain('Acceso Denegado (403)');
    expect(contenedor.textContent).toContain('CLIENTE');
    expect(contenedor.querySelector('a[href="/"]')).not.toBeNull();

    // 3. VENDEDOR intentando acceder a ruta de ADMINISTRADOR
    act(() => root.unmount());
    root = createRoot(contenedor);
    const vendedor = makeUser('VENDEDOR');
    window.localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-vendedor');
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(vendedor));
    fetchSpy.and.callFake(async () => jsonResponse(vendedor, 200));

    await renderAndSettle(
      root,
      <AuthProvider>
        <ProtectedRoute allowedRoles={['ADMINISTRADOR']}>
          <div id="contenido-admin">Panel Secreto Admin</div>
        </ProtectedRoute>
      </AuthProvider>
    );

    expect(contenedor.querySelector('#contenido-admin')).toBeNull();
    expect(contenedor.textContent).toContain('Acceso Denegado (403)');
    expect(contenedor.textContent).toContain('VENDEDOR');

    // 4. ADMINISTRADOR autorizado
    act(() => root.unmount());
    root = createRoot(contenedor);
    const admin = makeUser('ADMINISTRADOR');
    window.localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-admin');
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(admin));
    fetchSpy.and.callFake(async () => jsonResponse(admin, 200));

    await renderAndSettle(
      root,
      <AuthProvider>
        <ProtectedRoute allowedRoles={['ADMINISTRADOR']}>
          <div id="contenido-admin">Panel Secreto Admin</div>
        </ProtectedRoute>
      </AuthProvider>
    );

    expect(contenedor.querySelector('#contenido-admin')?.textContent).toBe(
      'Panel Secreto Admin'
    );
  });

  it('Navbar renderiza enlaces exclusivos según rol (invitado, CLIENTE, VENDEDOR y ADMINISTRADOR)', async () => {
    const renderNavbarWithRole = async (rol: Rol | null) => {
      act(() => root.unmount());
      window.localStorage.clear();
      root = createRoot(contenedor);

      if (rol) {
        const user = makeUser(rol, { nombre: `Nombre${rol}` });
        window.localStorage.setItem(AUTH_TOKEN_KEY, `jwt-${rol}`);
        window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
        fetchSpy.and.callFake(async () => jsonResponse(user, 200));
      }

      await renderAndSettle(
        root,
        <AuthProvider>
          <Navbar />
        </AuthProvider>
      );
    };

    // Invitado
    await renderNavbarWithRole(null);
    expect(contenedor.textContent).toContain('Iniciar sesión');
    expect(contenedor.textContent).toContain('Registrarse');
    expect(contenedor.querySelector('a[href="/login"]')).not.toBeNull();
    expect(contenedor.querySelector('a[href="/registro"]')).not.toBeNull();
    expect(contenedor.textContent).not.toContain('Mis Pedidos');
    expect(contenedor.textContent).not.toContain('Panel Vendedor');
    expect(contenedor.textContent).not.toContain('Panel Admin');

    // CLIENTE
    await renderNavbarWithRole('CLIENTE');
    expect(contenedor.textContent).toContain('Mis Pedidos');
    expect(contenedor.querySelector('a[href="/mis-pedidos"]')).not.toBeNull();
    expect(contenedor.textContent).toContain('NombreCLIENTE');
    expect(contenedor.textContent).toContain('CLIENTE');
    expect(contenedor.textContent).toContain('Cerrar sesión');
    expect(contenedor.textContent).not.toContain('Panel Vendedor');
    expect(contenedor.textContent).not.toContain('Panel Admin');
    expect(contenedor.textContent).not.toContain('Iniciar sesión');

    // VENDEDOR
    await renderNavbarWithRole('VENDEDOR');
    expect(contenedor.textContent).toContain('Panel Vendedor');
    expect(contenedor.querySelector('a[href="/vendedor"]')).not.toBeNull();
    expect(contenedor.textContent).toContain('NombreVENDEDOR');
    expect(contenedor.textContent).toContain('VENDEDOR');
    expect(contenedor.textContent).toContain('Cerrar sesión');
    expect(contenedor.textContent).not.toContain('Panel Admin');
    expect(contenedor.textContent).not.toContain('Mis Pedidos');

    // ADMINISTRADOR
    await renderNavbarWithRole('ADMINISTRADOR');
    expect(contenedor.textContent).toContain('Panel Admin');
    expect(contenedor.querySelector('a[href="/admin"]')).not.toBeNull();
    expect(contenedor.textContent).toContain('NombreADMINISTRADOR');
    expect(contenedor.textContent).toContain('ADMINISTRADOR');
    expect(contenedor.textContent).toContain('Cerrar sesión');
    expect(contenedor.textContent).not.toContain('Panel Vendedor');
    expect(contenedor.textContent).not.toContain('Mis Pedidos');

    // Cerrar sesión desde Navbar devuelve vista invitado
    const logoutBtn = Array.from(contenedor.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Cerrar sesión')
    );
    expect(logoutBtn).toBeDefined();
    await act(async () => {
      logoutBtn?.click();
    });
    expect(contenedor.textContent).toContain('Iniciar sesión');
    expect(contenedor.textContent).not.toContain('Panel Admin');
  });
});
