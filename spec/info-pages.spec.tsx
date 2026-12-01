/// <reference types="jasmine" />
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { CartProvider } from '../app/context/CartContext';
import OfertasPage from '../app/ofertas/page';
import NosotrosPage from '../app/nosotros/page';
import BlogPage from '../app/blog/page';
import { ProductoDto } from '../app/types/api';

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

describe('Páginas informativas y Ofertas (F4)', () => {
  let contenedor: HTMLDivElement;
  let root: Root;
  let fetchSpy: jasmine.Spy<typeof window.fetch>;

  beforeEach(() => {
    contenedor = document.createElement('div');
    document.body.appendChild(contenedor);
    root = createRoot(contenedor);
    fetchSpy = spyOn(window, 'fetch');
  });

  afterEach(() => {
    act(() => root.unmount());
    contenedor.remove();
  });

  it('OfertasPage carga productos activos desde GET /api/v1/productos?soloActivos=true, muestra disponibles y filtra por precio', async () => {
    const productosMock: ProductoDto[] = [
      {
        id: 1,
        nombre: 'Labial Económico Glow',
        marca: 'Norbert',
        descripcion: 'Color hidratante',
        precio: 4500,
        stock: 15,
        disponible: true,
        imagenUrl: null,
        activo: true,
        categoriaId: 2,
        categoriaNombre: 'Labios',
      },
      {
        id: 2,
        nombre: 'Base Satinada Velvet',
        marca: 'Norbert Pro',
        descripcion: 'Cobertura media',
        precio: 8500,
        stock: 8,
        disponible: true,
        imagenUrl: null,
        activo: true,
        categoriaId: 1,
        categoriaNombre: 'Rostro',
      },
      {
        id: 3,
        nombre: 'Paleta Glam Pro',
        marca: 'Norbert Luxe',
        descripcion: '12 tonos alta pigmentación',
        precio: 14990,
        stock: 5,
        disponible: true,
        imagenUrl: null,
        activo: true,
        categoriaId: 3,
        categoriaNombre: 'Ojos',
      },
      {
        id: 4,
        nombre: 'Corrector Agotado',
        marca: 'Norbert',
        descripcion: 'Sin stock',
        precio: 3990,
        stock: 0,
        disponible: false,
        imagenUrl: null,
        activo: true,
        categoriaId: 1,
        categoriaNombre: 'Rostro',
      },
    ];

    fetchSpy.and.callFake(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/v1/productos')) {
        return jsonResponse(productosMock, 200);
      }
      return jsonResponse({ message: 'Not Found' }, 404);
    });

    await renderAndSettle(
      root,
      <CartProvider>
        <OfertasPage />
      </CartProvider>
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [requestUrl, requestInit] = fetchSpy.calls.argsFor(0);
    const parsedUrl = new URL(String(requestUrl));
    expect(parsedUrl.pathname).toBe('/api/v1/productos');
    expect(parsedUrl.searchParams.get('soloActivos')).toBe('true');
    expect(requestInit?.method).toBe('GET');

    expect(contenedor.textContent).toContain('Ofertas y Destacados');
    expect(contenedor.textContent).toContain('Mostrando 3 de 3 productos disponibles');
    expect(contenedor.textContent).toContain('Labial Económico Glow');
    expect(contenedor.textContent).toContain('Base Satinada Velvet');
    expect(contenedor.textContent).toContain('Paleta Glam Pro');
    expect(contenedor.textContent).not.toContain('Corrector Agotado');

    const botones = Array.from(contenedor.querySelectorAll('button'));
    const btnHasta5000 = botones.find((b) => b.textContent?.trim() === 'Hasta $5.000');
    expect(btnHasta5000).toBeDefined();

    await act(async () => {
      btnHasta5000!.click();
    });

    expect(contenedor.textContent).toContain('Mostrando 1 de 3 productos disponibles');
    expect(contenedor.textContent).toContain('Labial Económico Glow');
    expect(contenedor.textContent).not.toContain('Base Satinada Velvet');
    expect(contenedor.textContent).not.toContain('Paleta Glam Pro');

    const btnDesde10000 = botones.find((b) => b.textContent?.trim() === 'Más de $10.000');
    expect(btnDesde10000).toBeDefined();

    await act(async () => {
      btnDesde10000!.click();
    });

    expect(contenedor.textContent).toContain('Mostrando 1 de 3 productos disponibles');
    expect(contenedor.textContent).toContain('Paleta Glam Pro');
    expect(contenedor.textContent).not.toContain('Labial Económico Glow');
  });

  it('NosotrosPage renderiza el título institucional, misión, visión y enlaces hacia /categorias y /contacto', async () => {
    await renderAndSettle(root, <NosotrosPage />);

    const heading = contenedor.querySelector('h1');
    expect(heading?.textContent).toContain('Norbert Makeup');
    expect(contenedor.textContent).toContain('Sobre nosotros');
    expect(contenedor.textContent).toContain('Misión');
    expect(contenedor.textContent).toContain('Visión');

    const linkCategorias = contenedor.querySelector('a[href="/categorias"]');
    const linkContacto = contenedor.querySelector('a[href="/contacto"]');
    expect(linkCategorias).not.toBeNull();
    expect(linkContacto).not.toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('BlogPage renderiza los artículos de maquillaje y expande/colapsa el contenido completo con aria-expanded', async () => {
    await renderAndSettle(root, <BlogPage />);

    expect(contenedor.textContent).toContain('Blog Norbert Makeup');
    const articulos = contenedor.querySelectorAll('article');
    expect(articulos.length).toBe(4);
    expect(contenedor.textContent).toContain('Cómo elegir la base perfecta para tu tono de piel');

    const primerBoton = articulos[0].querySelector('button[aria-expanded]') as HTMLButtonElement | null;
    expect(primerBoton).not.toBeNull();
    expect(primerBoton!.getAttribute('aria-expanded')).toBe('false');
    expect(primerBoton!.textContent?.trim()).toBe('Leer artículo');
    expect(articulos[0].textContent).not.toContain('Lo primero es identificar tu subtono');

    await act(async () => {
      primerBoton!.click();
    });

    expect(primerBoton!.getAttribute('aria-expanded')).toBe('true');
    expect(primerBoton!.textContent?.trim()).toBe('Cerrar artículo');
    expect(articulos[0].textContent).toContain('Lo primero es identificar tu subtono');

    await act(async () => {
      primerBoton!.click();
    });

    expect(primerBoton!.getAttribute('aria-expanded')).toBe('false');
    expect(primerBoton!.textContent?.trim()).toBe('Leer artículo');
    expect(articulos[0].textContent).not.toContain('Lo primero es identificar tu subtono');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
