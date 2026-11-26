/// <reference types="jasmine" />
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import AdminPage from '../app/admin/page';
import {
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  AuthProvider,
} from '../app/context/AuthContext';
import {
  ApiError,
  boletasApi,
  categoriasApi,
  productosApi,
  usuariosApi,
} from '../app/services/api';
import {
  BoletaDto,
  CategoriaDto,
  ProductoDto,
  ProductoPayload,
  Rol,
  UsuarioAuth,
  UsuarioCreatePayload,
  UsuarioDto,
} from '../app/types/api';
import VendedorPage from '../app/vendedor/page';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function jsonResponse(body: unknown, status = 200): Response {
  if (status === 204) {
    return new Response(null, { status: 204 });
  }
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
  await act(async () => {
    await flushAsync();
  });
}

function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    'value'
  )?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function setSelectValue(select: HTMLSelectElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLSelectElement.prototype,
    'value'
  )?.set;
  setter?.call(select, value);
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

function makeAuthUser(rol: Rol, overrides: Partial<UsuarioAuth> = {}): UsuarioAuth {
  return {
    id: rol === 'ADMINISTRADOR' ? 1 : rol === 'VENDEDOR' ? 2 : 3,
    run: '15.234.567-8',
    nombre: `Nombre_${rol}`,
    apellido: 'Norbert',
    correo: `${rol.toLowerCase()}@norbert.cl`,
    direccion: 'Av. Providencia 500',
    rol,
    activo: true,
    ...overrides,
  };
}

const CATEGORIAS_MOCK: CategoriaDto[] = [
  { id: 1, nombre: 'Rostro', descripcion: 'Bases y correctores', activa: true },
  { id: 2, nombre: 'Labios', descripcion: 'Labiales y brillos', activa: true },
  { id: 3, nombre: 'Edición Limitada', descripcion: 'Colección pasada', activa: false },
];

const PRODUCTOS_MOCK: ProductoDto[] = [
  {
    id: 1,
    nombre: 'Base Líquida Satinada',
    marca: 'Norbert Pro',
    descripcion: 'Cobertura modulable con acabado natural',
    precio: 12990,
    stock: 15,
    disponible: true,
    imagenUrl: null,
    activo: true,
    categoriaId: 1,
    categoriaNombre: 'Rostro',
  },
  {
    id: 2,
    nombre: 'Labial Mate Rubí',
    marca: 'Glam Studio',
    descripcion: 'Pigmentación intensa de larga duración',
    precio: 6990,
    stock: 3,
    disponible: true,
    imagenUrl: null,
    activo: true,
    categoriaId: 2,
    categoriaNombre: 'Labios',
  },
  {
    id: 3,
    nombre: 'Iluminador Dorado',
    marca: 'Norbert Pro',
    descripcion: 'Destellos cálidos',
    precio: 9990,
    stock: 0,
    disponible: false,
    imagenUrl: null,
    activo: true,
    categoriaId: 1,
    categoriaNombre: 'Rostro',
  },
];

const BOLETAS_MOCK: BoletaDto[] = [
  {
    id: 10,
    numeroBoleta: 'BOL-2026-0010',
    usuarioId: 3,
    usuarioCorreo: 'cliente@norbert.cl',
    fechaEmision: '2026-11-25T14:30:00Z',
    total: 19980,
    estado: 'PAGADA',
    nombreCliente: 'Camila',
    apellidosCliente: 'Rojas Vidal',
    correoCliente: 'camila@norbert.cl',
    calle: 'Av. Apoquindo 4500',
    departamento: '1204',
    region: 'Región Metropolitana',
    comuna: 'Las Condes',
    indicaciones: 'Entregar en conserjería',
    detalles: [
      {
        id: 101,
        productoId: 1,
        productoNombre: 'Base Líquida Satinada',
        cantidad: 1,
        precioUnitario: 12990,
        subtotal: 12990,
      },
      {
        id: 102,
        productoId: 2,
        productoNombre: 'Labial Mate Rubí',
        cantidad: 1,
        precioUnitario: 6990,
        subtotal: 6990,
      },
    ],
  },
  {
    id: 11,
    numeroBoleta: 'BOL-2026-0011',
    usuarioId: 3,
    usuarioCorreo: 'cliente@norbert.cl',
    fechaEmision: '2026-11-26T10:15:00Z',
    total: 9990,
    estado: 'CANCELADA',
    nombreCliente: 'Valentina',
    apellidosCliente: 'Díaz Mora',
    correoCliente: 'valentina@norbert.cl',
    calle: 'Los Leones 890',
    departamento: null,
    region: 'Región Metropolitana',
    comuna: 'Providencia',
    indicaciones: null,
    detalles: [
      {
        id: 103,
        productoId: 3,
        productoNombre: 'Iluminador Dorado',
        cantidad: 1,
        precioUnitario: 9990,
        subtotal: 9990,
      },
    ],
  },
];

const USUARIOS_MOCK: UsuarioDto[] = [
  {
    id: 1,
    run: '11.111.111-1',
    nombre: 'Admin',
    apellido: 'Principal',
    correo: 'admin@norbert.cl',
    direccion: 'Casa Matriz 100',
    rol: 'ADMINISTRADOR',
    activo: true,
    fechaCreacion: '2026-01-10T09:00:00Z',
  },
  {
    id: 2,
    run: '22.222.222-2',
    nombre: 'Sofía',
    apellido: 'Ventas',
    correo: 'vendedor@norbert.cl',
    direccion: 'Sucursal Centro 200',
    rol: 'VENDEDOR',
    activo: true,
    fechaCreacion: '2026-02-15T11:30:00Z',
  },
  {
    id: 3,
    run: '33.333.333-3',
    nombre: 'Camila',
    apellido: 'Rojas',
    correo: 'cliente@norbert.cl',
    direccion: 'Av. Apoquindo 4500',
    rol: 'CLIENTE',
    activo: false,
    fechaCreacion: '2026-03-20T16:45:00Z',
  },
];

describe('Paneles RBAC (/vendedor y /admin) y Mutaciones API (F3)', () => {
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

  it('VendedorPage bloquea a CLIENTE (403) y para VENDEDOR muestra solo lectura de Productos y Órdenes con detalle sin controles de escritura ni Usuarios/Categorías', async () => {
    // 1. CLIENTE recibe Acceso Denegado (403) sin consultar productos ni boletas
    const cliente = makeAuthUser('CLIENTE');
    window.localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-cliente-f3');
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(cliente));

    fetchSpy.and.callFake(async (input: RequestInfo | URL) => {
      if (String(input).endsWith('/api/v1/auth/me')) {
        return jsonResponse(cliente, 200);
      }
      return jsonResponse({ message: 'Unexpected call' }, 500);
    });

    await renderAndSettle(
      root,
      <AuthProvider>
        <VendedorPage />
      </AuthProvider>
    );

    expect(contenedor.textContent).toContain('Acceso Denegado (403)');
    expect(contenedor.querySelector('[data-testid="current-role"]')?.textContent).toBe('CLIENTE');
    const urlsCliente = fetchSpy.calls.all().map((c) => String(c.args[0]));
    expect(urlsCliente.some((u) => u.includes('/api/v1/productos'))).toBeFalse();
    expect(urlsCliente.some((u) => u.includes('/api/v1/boletas'))).toBeFalse();

    // 2. VENDEDOR accede en modo solo lectura estricto
    act(() => root.unmount());
    window.localStorage.clear();
    fetchSpy.calls.reset();
    root = createRoot(contenedor);

    const vendedor = makeAuthUser('VENDEDOR');
    window.localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-vendedor-f3');
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(vendedor));

    fetchSpy.and.callFake(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/api/v1/auth/me')) return jsonResponse(vendedor, 200);
      if (url.includes('/api/v1/productos')) return jsonResponse(PRODUCTOS_MOCK, 200);
      if (url.includes('/api/v1/boletas')) return jsonResponse(BOLETAS_MOCK, 200);
      return jsonResponse({ message: 'Not Found' }, 404);
    });

    await renderAndSettle(
      root,
      <AuthProvider>
        <VendedorPage />
      </AuthProvider>
    );

    // Solo 2 pestañas: Productos y Órdenes (sin Categorías ni Usuarios)
    const tabs = Array.from(contenedor.querySelectorAll('[role="tab"]'));
    expect(tabs.length).toBe(2);
    expect(tabs[0].textContent).toContain('Productos');
    expect(tabs[1].textContent).toContain('Órdenes');
    expect(contenedor.textContent).not.toContain('Gestión de Usuarios');
    expect(contenedor.textContent).not.toContain('Gestión de Categorías');

    // Productos cargados y detalle solo lectura
    expect(contenedor.textContent).toContain('Base Líquida Satinada');
    expect(contenedor.textContent).toContain('Iluminador Dorado');
    expect(contenedor.textContent).toContain('Agotado');

    const btnDetalleProd = contenedor.querySelector(
      '[data-testid="vendedor-producto-detalle-1"]'
    ) as HTMLButtonElement;
    expect(btnDetalleProd).not.toBeNull();
    await act(async () => {
      btnDetalleProd.click();
    });

    const panelProd = contenedor.querySelector('[data-testid="vendedor-producto-detail-panel"]');
    expect(panelProd).not.toBeNull();
    expect(panelProd?.textContent).toContain('Cobertura modulable con acabado natural');
    expect(panelProd?.textContent).toContain('$12.990');

    // Cambiar a pestaña Órdenes y abrir detalle de una boleta
    const tabOrdenes = contenedor.querySelector(
      '[data-testid="vendedor-tab-ordenes"]'
    ) as HTMLButtonElement;
    await act(async () => {
      tabOrdenes.click();
    });

    expect(contenedor.textContent).toContain('BOL-2026-0010');
    expect(contenedor.textContent).toContain('Camila Rojas Vidal');

    const btnDetalleBoleta = contenedor.querySelector(
      '[data-testid="vendedor-boleta-detalle-10"]'
    ) as HTMLButtonElement;
    expect(btnDetalleBoleta).not.toBeNull();
    await act(async () => {
      btnDetalleBoleta.click();
    });

    const panelBoleta = contenedor.querySelector('[data-testid="vendedor-boleta-detail-panel"]');
    expect(panelBoleta).not.toBeNull();
    expect(panelBoleta?.textContent).toContain('Av. Apoquindo 4500, Depto 1204, Las Condes');
    expect(panelBoleta?.textContent).toContain('Base Líquida Satinada');
    expect(panelBoleta?.textContent).toContain('Labial Mate Rubí');

    // Verificar ausencia absoluta de controles de escritura
    const textosBotones = Array.from(contenedor.querySelectorAll('button')).map(
      (b) => b.textContent?.trim() ?? ''
    );
    for (const prohibido of ['Crear', 'Nuevo', 'Editar', 'Eliminar', 'Guardar', 'Desactivar']) {
      expect(textosBotones.some((t) => t.includes(prohibido))).toBeFalse();
    }
    const urlsVendedor = fetchSpy.calls.all().map((c) => String(c.args[0]));
    expect(urlsVendedor.some((u) => u.includes('/api/v1/usuarios'))).toBeFalse();
    expect(urlsVendedor.some((u) => u.includes('/api/v1/categorias'))).toBeFalse();
  });

  it('AdminPage bloquea con 403 tanto a VENDEDOR como a CLIENTE sin disparar llamadas a /api/v1/usuarios', async () => {
    for (const rol of ['VENDEDOR', 'CLIENTE'] as const) {
      act(() => root.unmount());
      window.localStorage.clear();
      fetchSpy.calls.reset();
      root = createRoot(contenedor);

      const usuario = makeAuthUser(rol);
      window.localStorage.setItem(AUTH_TOKEN_KEY, `jwt-${rol.toLowerCase()}-admin-check`);
      window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(usuario));

      fetchSpy.and.callFake(async (input: RequestInfo | URL) => {
        if (String(input).endsWith('/api/v1/auth/me')) {
          return jsonResponse(usuario, 200);
        }
        return jsonResponse({ message: 'Forbidden' }, 403);
      });

      await renderAndSettle(
        root,
        <AuthProvider>
          <AdminPage />
        </AuthProvider>
      );

      expect(contenedor.textContent).toContain('Acceso Denegado (403)');
      expect(contenedor.querySelector('[data-testid="current-role"]')?.textContent).toBe(rol);
      expect(contenedor.querySelector('[data-testid="admin-seccion-dashboard"]')).toBeNull();

      const urls = fetchSpy.calls.all().map((c) => String(c.args[0]));
      expect(urls.some((u) => u.includes('/api/v1/usuarios'))).toBeFalse();
      expect(urls.some((u) => u.includes('/api/v1/boletas'))).toBeFalse();
    }
  });

  it('AdminPage Dashboard carga en paralelo /boletas, /productos, /categorias y /usuarios para ADMINISTRADOR y muestra KPIs reales', async () => {
    const admin = makeAuthUser('ADMINISTRADOR');
    window.localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-admin-dashboard');
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(admin));

    fetchSpy.and.callFake(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/api/v1/auth/me')) return jsonResponse(admin, 200);
      if (url.endsWith('/api/v1/boletas')) return jsonResponse(BOLETAS_MOCK, 200);
      if (url.endsWith('/api/v1/productos')) return jsonResponse(PRODUCTOS_MOCK, 200);
      if (url.endsWith('/api/v1/categorias')) return jsonResponse(CATEGORIAS_MOCK, 200);
      if (url.endsWith('/api/v1/usuarios')) return jsonResponse(USUARIOS_MOCK, 200);
      return jsonResponse({ message: 'Not Found' }, 404);
    });

    await renderAndSettle(
      root,
      <AuthProvider>
        <AdminPage />
      </AuthProvider>
    );

    const llamadas = fetchSpy.calls.all();
    const urls = llamadas.map((c) => String(c.args[0]));
    expect(urls.some((u) => u.endsWith('/api/v1/boletas'))).toBeTrue();
    expect(urls.some((u) => u.endsWith('/api/v1/productos'))).toBeTrue();
    expect(urls.some((u) => u.endsWith('/api/v1/categorias'))).toBeTrue();
    expect(urls.some((u) => u.endsWith('/api/v1/usuarios'))).toBeTrue();

    const usuariosCall = llamadas.find((c) => String(c.args[0]).endsWith('/api/v1/usuarios'));
    expect(new Headers(usuariosCall?.args[1]?.headers).get('Authorization')).toBe(
      'Bearer jwt-admin-dashboard'
    );

    // Verificar tarjetas KPI
    const kpiOrdenes = contenedor.querySelector('[data-testid="kpi-ordenes"]');
    expect(kpiOrdenes?.textContent).toContain('2');
    // Solo suma no canceladas ($19.980, excluye $9.990 CANCELADA)
    expect(kpiOrdenes?.textContent).toContain('$19.980');

    const kpiProductos = contenedor.querySelector('[data-testid="kpi-productos"]');
    expect(kpiProductos?.textContent).toContain('3');
    expect(kpiProductos?.textContent).toContain('Stock bajo (≤5): 1');
    expect(kpiProductos?.textContent).toContain('Agotados: 1');

    const kpiCategorias = contenedor.querySelector('[data-testid="kpi-categorias"]');
    expect(kpiCategorias?.textContent).toContain('2');
    expect(kpiCategorias?.textContent).toContain('de 3 registradas');

    const kpiUsuarios = contenedor.querySelector('[data-testid="kpi-usuarios"]');
    expect(kpiUsuarios?.textContent).toContain('3');
    expect(kpiUsuarios?.textContent).toContain('Activos: 2');
  });

  it('Mutaciones API envían método HTTP exacto, ruta, Authorization Bearer y JSON, propagando ApiError ante 409 y 403', async () => {
    window.localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-admin-mutaciones');

    // 1. productosApi.crear -> POST /api/v1/productos
    const nuevoProdPayload: ProductoPayload = {
      nombre: 'Rubor Mineral',
      marca: 'Norbert Pro',
      descripcion: 'Tono durazno',
      precio: 8990,
      stock: 12,
      activo: true,
      categoriaId: 1,
    };
    const nuevoProdResp: ProductoDto = {
      id: 40,
      ...nuevoProdPayload,
      descripcion: nuevoProdPayload.descripcion ?? null,
      imagenUrl: null,
      activo: true,
      disponible: true,
      categoriaNombre: 'Rostro',
    };
    fetchSpy.and.callFake(async () => jsonResponse(nuevoProdResp, 201));

    const prodCreado = await productosApi.crear(nuevoProdPayload);
    expect(prodCreado).toEqual(nuevoProdResp);
    let [url, init] = fetchSpy.calls.mostRecent().args;
    expect(String(url)).toMatch(/\/api\/v1\/productos$/);
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer jwt-admin-mutaciones');
    expect(JSON.parse(String(init?.body))).toEqual(nuevoProdPayload);

    // 2. categoriasApi.eliminar -> DELETE /api/v1/categorias/{id} (204 y 409 Conflict)
    fetchSpy.and.callFake(async () => jsonResponse(null, 204));
    const resDel = await categoriasApi.eliminar(3);
    expect(resDel).toBeUndefined();
    [url, init] = fetchSpy.calls.mostRecent().args;
    expect(String(url)).toMatch(/\/api\/v1\/categorias\/3$/);
    expect(init?.method).toBe('DELETE');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer jwt-admin-mutaciones');

    fetchSpy.and.callFake(async () =>
      jsonResponse(
        {
          timestamp: '2026-11-26T18:40:00Z',
          status: 409,
          error: 'Conflict',
          message: 'No se puede eliminar una categoría con productos asociados',
          path: '/api/v1/categorias/1',
        },
        409
      )
    );
    let err409: unknown = null;
    try {
      await categoriasApi.eliminar(1);
    } catch (e) {
      err409 = e;
    }
    expect(err409 instanceof ApiError).toBeTrue();
    expect((err409 as ApiError).status).toBe(409);
    expect((err409 as ApiError).message).toContain('productos asociados');

    // 3. boletasApi.actualizarEstado -> PATCH /api/v1/boletas/{id}/estado
    const boletaEnviada: BoletaDto = { ...BOLETAS_MOCK[0], estado: 'ENVIADA' };
    fetchSpy.and.callFake(async () => jsonResponse(boletaEnviada, 200));

    const resPatch = await boletasApi.actualizarEstado(10, 'ENVIADA');
    expect(resPatch.estado).toBe('ENVIADA');
    [url, init] = fetchSpy.calls.mostRecent().args;
    expect(String(url)).toMatch(/\/api\/v1\/boletas\/10\/estado$/);
    expect(init?.method).toBe('PATCH');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer jwt-admin-mutaciones');
    expect(JSON.parse(String(init?.body))).toEqual({ estado: 'ENVIADA' });

    // 4. usuariosApi.crear -> POST /api/v1/usuarios (éxito 201 y error 403)
    const nuevoUsrPayload: UsuarioCreatePayload = {
      nombre: 'Elena',
      apellido: 'Mendoza',
      correo: 'elena@norbert.cl',
      contrasena: 'Password123',
      run: '16.543.210-K',
      rol: 'VENDEDOR',
      activo: true,
    };
    const nuevoUsrResp: UsuarioDto = {
      id: 99,
      run: '16.543.210-K',
      nombre: 'Elena',
      apellido: 'Mendoza',
      correo: 'elena@norbert.cl',
      direccion: null,
      rol: 'VENDEDOR',
      activo: true,
      fechaCreacion: '2026-11-26T19:00:00Z',
    };
    fetchSpy.and.callFake(async () => jsonResponse(nuevoUsrResp, 201));

    const usrCreado = await usuariosApi.crear(nuevoUsrPayload);
    expect(usrCreado).toEqual(nuevoUsrResp);
    [url, init] = fetchSpy.calls.mostRecent().args;
    expect(String(url)).toMatch(/\/api\/v1\/usuarios$/);
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer jwt-admin-mutaciones');
    expect(JSON.parse(String(init?.body))).toEqual(nuevoUsrPayload);

    fetchSpy.and.callFake(async () =>
      jsonResponse(
        {
          timestamp: '2026-11-26T19:01:00Z',
          status: 403,
          error: 'Forbidden',
          message: 'Acceso denegado: se requiere rol ADMINISTRADOR',
          path: '/api/v1/usuarios',
        },
        403
      )
    );
    let err403: unknown = null;
    try {
      await usuariosApi.crear(nuevoUsrPayload);
    } catch (e) {
      err403 = e;
    }
    expect(err403 instanceof ApiError).toBeTrue();
    expect((err403 as ApiError).status).toBe(403);
  });

  it('Flujo interactivo en AdminPage: crea nueva categoría vía POST /api/v1/categorias y actualiza estado de orden vía PATCH /api/v1/boletas/{id}/estado', async () => {
    const admin = makeAuthUser('ADMINISTRADOR');
    window.localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-admin-flujo');
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(admin));

    fetchSpy.and.callFake(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method ?? 'GET').toUpperCase();

      if (url.endsWith('/api/v1/auth/me') && method === 'GET') {
        return jsonResponse(admin, 200);
      }
      if (url.endsWith('/api/v1/boletas') && method === 'GET') {
        return jsonResponse(BOLETAS_MOCK, 200);
      }
      if (url.endsWith('/api/v1/productos') && method === 'GET') {
        return jsonResponse(PRODUCTOS_MOCK, 200);
      }
      if (url.endsWith('/api/v1/categorias') && method === 'GET') {
        return jsonResponse(CATEGORIAS_MOCK, 200);
      }
      if (url.endsWith('/api/v1/usuarios') && method === 'GET') {
        return jsonResponse(USUARIOS_MOCK, 200);
      }
      if (url.endsWith('/api/v1/categorias') && method === 'POST') {
        const body = JSON.parse(String(init?.body)) as {
          nombre: string;
          descripcion?: string;
          activa?: boolean;
        };
        const creada: CategoriaDto = {
          id: 99,
          nombre: body.nombre,
          descripcion: body.descripcion ?? null,
          activa: body.activa ?? true,
        };
        return jsonResponse(creada, 201);
      }
      if (url.endsWith('/api/v1/boletas/10/estado') && method === 'PATCH') {
        const body = JSON.parse(String(init?.body)) as { estado: BoletaDto['estado'] };
        return jsonResponse({ ...BOLETAS_MOCK[0], estado: body.estado }, 200);
      }
      return jsonResponse({ message: 'Not Found' }, 404);
    });

    await renderAndSettle(
      root,
      <AuthProvider>
        <AdminPage />
      </AuthProvider>
    );

    // 1. Pestaña Categorías -> crear nueva categoría
    const tabCategorias = contenedor.querySelector(
      '[data-testid="admin-tab-categorias"]'
    ) as HTMLButtonElement;
    await act(async () => {
      tabCategorias.click();
    });

    const inputNombre = contenedor.querySelector(
      '[data-testid="admin-categoria-nombre"]'
    ) as HTMLInputElement;
    const inputDesc = contenedor.querySelector(
      '[data-testid="admin-categoria-descripcion"]'
    ) as HTMLInputElement;
    const formCat = contenedor.querySelector(
      '[data-testid="admin-categoria-form"]'
    ) as HTMLFormElement;

    await act(async () => {
      setInputValue(inputNombre, 'Skincare Nocturno');
      setInputValue(inputDesc, 'Sueros y cremas hidratantes');
    });

    await act(async () => {
      formCat.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await act(async () => {
      await flushAsync();
    });

    const postCatCall = fetchSpy.calls
      .all()
      .find(
        (c) =>
          String(c.args[0]).endsWith('/api/v1/categorias') &&
          c.args[1]?.method === 'POST'
      );
    expect(postCatCall).toBeDefined();
    expect(JSON.parse(String(postCatCall?.args[1]?.body))).toEqual({
      nombre: 'Skincare Nocturno',
      descripcion: 'Sueros y cremas hidratantes',
      activa: true,
    });
    expect(contenedor.textContent).toContain('Skincare Nocturno');

    // 2. Pestaña Órdenes -> actualizar estado vía PATCH y verificar bloqueo de CANCELADA
    const tabOrdenes = contenedor.querySelector(
      '[data-testid="admin-tab-ordenes"]'
    ) as HTMLButtonElement;
    await act(async () => {
      tabOrdenes.click();
    });

    const selectCancelada = contenedor.querySelector(
      '[data-testid="admin-boleta-estado-select-11"]'
    ) as HTMLSelectElement;
    const btnGuardarCancelada = contenedor.querySelector(
      '[data-testid="admin-boleta-guardar-estado-11"]'
    ) as HTMLButtonElement;
    expect(selectCancelada.disabled).toBeTrue();
    expect(btnGuardarCancelada.disabled).toBeTrue();

    const selectBoleta10 = contenedor.querySelector(
      '[data-testid="admin-boleta-estado-select-10"]'
    ) as HTMLSelectElement;
    const btnGuardar10 = contenedor.querySelector(
      '[data-testid="admin-boleta-guardar-estado-10"]'
    ) as HTMLButtonElement;

    await act(async () => {
      setSelectValue(selectBoleta10, 'ENVIADA');
    });
    await act(async () => {
      btnGuardar10.click();
    });
    await act(async () => {
      await flushAsync();
    });

    const patchCall = fetchSpy.calls
      .all()
      .find(
        (c) =>
          String(c.args[0]).endsWith('/api/v1/boletas/10/estado') &&
          c.args[1]?.method === 'PATCH'
      );
    expect(patchCall).toBeDefined();
    expect(JSON.parse(String(patchCall?.args[1]?.body))).toEqual({ estado: 'ENVIADA' });

    const rowBoleta10 = contenedor.querySelector('[data-testid="admin-boleta-row-10"]');
    expect(rowBoleta10?.textContent).toContain('ENVIADA');
  });
});
