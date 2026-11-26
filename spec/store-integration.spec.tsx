/// <reference types="jasmine" />
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import {
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  AuthProvider,
} from '../app/context/AuthContext';
import { Product } from '../app/context/CartContext';
import MisPedidosPage from '../app/mis-pedidos/page';
import {
  ApiError,
  boletasApi,
  categoriasApi,
  productosApi,
} from '../app/services/api';
import {
  BoletaCreatePayload,
  BoletaDto,
  CategoriaDto,
  ProductoDto,
  UsuarioAuth,
} from '../app/types/api';
import {
  agruparItemsCarrito,
  formatearPrecioCLP,
  mapProductoDtoToProduct,
} from '../app/utils/mappers';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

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
  await act(async () => {
    await flushAsync();
  });
}

describe('Integración Tienda REST: Mappers, API Clients y Mis Pedidos (F2)', () => {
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

  it('mapProductoDtoToProduct y formatearPrecioCLP transforman ProductoDto (disponible y agotado) al formato Product del catálogo', () => {
    expect(formatearPrecioCLP(6999)).toBe('$6.999');
    expect(formatearPrecioCLP(12990)).toBe('$12.990');
    expect(formatearPrecioCLP(0)).toBe('$0');

    const dtoDisponible: ProductoDto = {
      id: 15,
      nombre: 'Base Líquida Alta Cobertura',
      marca: 'Norbert Pro',
      descripcion: 'Acabado satinado de larga duración',
      precio: 6999,
      stock: 25,
      disponible: true,
      imagenUrl: 'https://cdn.norbert.cl/base.jpg',
      activo: true,
      categoriaId: 1,
      categoriaNombre: 'Rostro',
    };

    const dtoAgotado: ProductoDto = {
      id: 22,
      nombre: 'Paleta de Sombras Nude',
      marca: null,
      descripcion: null,
      precio: 12999,
      stock: 0,
      disponible: false,
      imagenUrl: null,
      activo: true,
      categoriaId: 3,
      categoriaNombre: 'Ojos',
    };

    const prodDisponible = mapProductoDtoToProduct(dtoDisponible);
    expect(prodDisponible).toEqual({
      id: '15',
      category: 'Rostro',
      name: 'Base Líquida Alta Cobertura',
      price: '$6.999',
      stocked: true,
      stock: 25,
      marca: 'Norbert Pro',
      descripcion: 'Acabado satinado de larga duración',
      imagenUrl: 'https://cdn.norbert.cl/base.jpg',
      categoriaId: 1,
      precioNumerico: 6999,
    });

    const prodAgotado = mapProductoDtoToProduct(dtoAgotado);
    expect(prodAgotado).toEqual({
      id: '22',
      category: 'Ojos',
      name: 'Paleta de Sombras Nude',
      price: '$12.999',
      stocked: false,
      stock: 0,
      marca: undefined,
      descripcion: undefined,
      imagenUrl: undefined,
      categoriaId: 3,
      precioNumerico: 12999,
    });
  });

  it('agruparItemsCarrito consolida productos repetidos sumando cantidades en { productoId, cantidad }', () => {
    const p1: Product = {
      id: '1',
      category: 'Rostro',
      name: 'Base Líquida',
      price: '$6.999',
      stocked: true,
    };
    const p2: Product = {
      id: '4',
      category: 'Labios',
      name: 'Labial Mate',
      price: '$4.999',
      stocked: true,
    };
    const p3: Product = {
      id: '9',
      category: 'Ojos',
      name: 'Delineador',
      price: '$5.999',
      stocked: true,
    };

    expect(agruparItemsCarrito([p1, p2, p1, p1, p3, p2])).toEqual([
      { productoId: 1, cantidad: 3 },
      { productoId: 4, cantidad: 2 },
      { productoId: 9, cantidad: 1 },
    ]);
    expect(agruparItemsCarrito([])).toEqual([]);
  });

  it('productosApi.listar y categoriasApi.listar construyen correctamente los query params y parsean la respuesta JSON', async () => {
    const categoriasMock: CategoriaDto[] = [
      { id: 1, nombre: 'Rostro', descripcion: 'Bases y correctores', activa: true },
      { id: 2, nombre: 'Labios', descripcion: 'Labiales y gloss', activa: true },
    ];
    const productosMock: ProductoDto[] = [
      {
        id: 7,
        nombre: 'Labial Mate Velvet',
        marca: 'Norbert',
        descripcion: 'Color intenso',
        precio: 4999,
        stock: 10,
        disponible: true,
        imagenUrl: null,
        activo: true,
        categoriaId: 2,
        categoriaNombre: 'Labios',
      },
    ];

    fetchSpy.and.callFake(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/v1/categorias')) {
        return jsonResponse(categoriasMock, 200);
      }
      if (url.includes('/api/v1/productos')) {
        return jsonResponse(productosMock, 200);
      }
      return jsonResponse({ message: 'Not Found' }, 404);
    });

    const categorias = await categoriasApi.listar(true);
    expect(categorias).toEqual(categoriasMock);
    const [catUrl, catInit] = fetchSpy.calls.argsFor(0);
    expect(String(catUrl)).toMatch(/\/api\/v1\/categorias\?soloActivas=true$/);
    expect(catInit?.method).toBe('GET');

    const productos = await productosApi.listar({
      categoriaId: 2,
      buscar: 'labial',
      soloActivos: true,
    });
    expect(productos).toEqual(productosMock);
    const [prodUrl, prodInit] = fetchSpy.calls.argsFor(1);
    const parsedProdUrl = new URL(String(prodUrl));
    expect(parsedProdUrl.pathname).toBe('/api/v1/productos');
    expect(parsedProdUrl.searchParams.get('categoriaId')).toBe('2');
    expect(parsedProdUrl.searchParams.get('buscar')).toBe('labial');
    expect(parsedProdUrl.searchParams.get('soloActivos')).toBe('true');
    expect(prodInit?.method).toBe('GET');
  });

  it('boletasApi.crear envía POST /api/v1/boletas con Bearer JWT y JSON correcto, y propaga ApiError 400 ante stock insuficiente', async () => {
    window.localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-compra-valido');

    const payload: BoletaCreatePayload = {
      nombreCliente: 'Camila',
      apellidosCliente: 'Soto Pérez',
      correoCliente: 'camila@norbert.cl',
      calle: 'Av. Providencia 1234',
      departamento: '603',
      region: 'Región Metropolitana de Santiago',
      comuna: 'Providencia',
      indicaciones: 'Dejar en conserjería',
      items: [{ productoId: 1, cantidad: 2 }],
    };

    const boletaCreadaMock: BoletaDto = {
      id: 101,
      numeroBoleta: 'BOL-2026-0101',
      usuarioId: 10,
      usuarioCorreo: 'camila@norbert.cl',
      fechaEmision: '2026-11-26T18:30:00Z',
      total: 13998,
      estado: 'PAGADA',
      nombreCliente: 'Camila',
      apellidosCliente: 'Soto Pérez',
      correoCliente: 'camila@norbert.cl',
      calle: 'Av. Providencia 1234',
      departamento: '603',
      region: 'Región Metropolitana de Santiago',
      comuna: 'Providencia',
      indicaciones: 'Dejar en conserjería',
      detalles: [
        {
          id: 501,
          productoId: 1,
          productoNombre: 'Base Líquida Alta Cobertura',
          cantidad: 2,
          precioUnitario: 6999,
          subtotal: 13998,
        },
      ],
    };

    // 1. Éxito 201 Created
    fetchSpy.and.callFake(async () => jsonResponse(boletaCreadaMock, 201));

    const result = await boletasApi.crear(payload);
    expect(result).toEqual(boletaCreadaMock);

    const [postUrl, postInit] = fetchSpy.calls.mostRecent().args;
    expect(String(postUrl)).toMatch(/\/api\/v1\/boletas$/);
    expect(postInit?.method).toBe('POST');
    const headers = new Headers(postInit?.headers);
    expect(headers.get('Authorization')).toBe('Bearer jwt-compra-valido');
    expect(headers.get('Content-Type')).toBe('application/json');
    expect(JSON.parse(String(postInit?.body))).toEqual(payload);

    // 2. Error 400 Stock insuficiente
    fetchSpy.and.callFake(async () =>
      jsonResponse(
        {
          timestamp: '2026-11-26T18:35:00Z',
          status: 400,
          error: 'Bad Request',
          message: 'Stock insuficiente para el producto Base Líquida Alta Cobertura',
          path: '/api/v1/boletas',
        },
        400
      )
    );

    let capturedError: unknown = null;
    try {
      await boletasApi.crear(payload);
    } catch (err) {
      capturedError = err;
    }

    expect(capturedError instanceof ApiError).toBeTrue();
    const apiErr = capturedError as ApiError;
    expect(apiErr.status).toBe(400);
    expect(apiErr.message).toBe('Stock insuficiente para el producto Base Líquida Alta Cobertura');
  });

  it('MisPedidosPage bloquea invitados con ProtectedRoute y renderiza las boletas con sus detalles para un CLIENTE autenticado', async () => {
    // 1. Invitado bloqueado por ProtectedRoute (no consulta mis-boletas)
    await renderAndSettle(
      root,
      <AuthProvider>
        <MisPedidosPage />
      </AuthProvider>
    );

    expect(contenedor.textContent).toContain('Acceso restringido');
    expect(contenedor.querySelector('a[href="/login"]')).not.toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();

    // 2. CLIENTE autenticado consulta GET /api/v1/boletas/mis-boletas y renderiza detalles
    act(() => root.unmount());
    root = createRoot(contenedor);

    const cliente: UsuarioAuth = {
      id: 10,
      run: '12.345.678-9',
      nombre: 'Camila',
      apellido: 'Soto',
      correo: 'camila@norbert.cl',
      direccion: 'Av. Providencia 1234',
      rol: 'CLIENTE',
      activo: true,
    };

    const misBoletasMock: BoletaDto[] = [
      {
        id: 205,
        numeroBoleta: 'BOL-2026-0205',
        usuarioId: 10,
        usuarioCorreo: 'camila@norbert.cl',
        fechaEmision: '2026-11-26T15:00:00Z',
        total: 18997,
        estado: 'PAGADA',
        nombreCliente: 'Camila',
        apellidosCliente: 'Soto',
        correoCliente: 'camila@norbert.cl',
        calle: 'Av. Providencia 1234',
        departamento: '603',
        region: 'Región Metropolitana de Santiago',
        comuna: 'Providencia',
        indicaciones: 'Entregar en recepción',
        detalles: [
          {
            id: 1,
            productoId: 1,
            productoNombre: 'Base Líquida Alta Cobertura',
            cantidad: 2,
            precioUnitario: 6999,
            subtotal: 13998,
          },
          {
            id: 2,
            productoId: 2,
            productoNombre: 'Labial Mate Velvet',
            cantidad: 1,
            precioUnitario: 4999,
            subtotal: 4999,
          },
        ],
      },
    ];

    window.localStorage.setItem(AUTH_TOKEN_KEY, 'jwt-cliente-pedidos');
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(cliente));

    fetchSpy.and.callFake(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/api/v1/auth/me')) {
        return jsonResponse(cliente, 200);
      }
      if (url.endsWith('/api/v1/boletas/mis-boletas')) {
        return jsonResponse(misBoletasMock, 200);
      }
      return jsonResponse({ message: 'Not Found' }, 404);
    });

    await renderAndSettle(
      root,
      <AuthProvider>
        <MisPedidosPage />
      </AuthProvider>
    );

    const misBoletasCall = fetchSpy.calls
      .all()
      .find((c) => String(c.args[0]).endsWith('/api/v1/boletas/mis-boletas'));
    expect(misBoletasCall).toBeDefined();
    const misBoletasHeaders = new Headers(misBoletasCall?.args[1]?.headers);
    expect(misBoletasHeaders.get('Authorization')).toBe('Bearer jwt-cliente-pedidos');

    expect(contenedor.textContent).toContain('Mis Pedidos');
    expect(contenedor.textContent).toContain('BOL-2026-0205');
    expect(contenedor.textContent).toContain('PAGADA');
    expect(contenedor.textContent).toContain('$18.997');
    expect(contenedor.textContent).toContain('Base Líquida Alta Cobertura');
    expect(contenedor.textContent).toContain('$13.998');
    expect(contenedor.textContent).toContain('Labial Mate Velvet');
    expect(contenedor.textContent).toContain('$4.999');
    expect(contenedor.textContent).toContain('Av. Providencia 1234');
  });
});
