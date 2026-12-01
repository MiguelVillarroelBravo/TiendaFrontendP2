/// <reference types="jasmine" />
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import Footer from '../app/components/Footer';
import ProductCatalog from '../app/components/ProductCatalog';
import AdminProductosSection from '../app/components/admin/AdminProductosSection';
import NosotrosPage from '../app/nosotros/page';
import { Product } from '../app/context/CartContext';
import { CategoriaDto, ProductoDto } from '../app/types/api';
import { obtenerImagenProducto } from '../app/utils/mappers';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Cierre Técnico EFT: HTML5 Semántico, Footer, Imágenes SVG, Video y Stock Crítico (F5)', () => {
  let contenedor: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    contenedor = document.createElement('div');
    document.body.appendChild(contenedor);
    root = createRoot(contenedor);
  });

  afterEach(() => {
    act(() => root.unmount());
    contenedor.remove();
  });

  it('Footer renderiza etiqueta semántica <footer>, marca Norbert Makeup y enlaces válidos de la tienda', () => {
    act(() => {
      root.render(<Footer />);
    });

    const footer = contenedor.querySelector('footer');
    expect(footer).not.toBeNull();
    expect(footer!.textContent).toContain('Norbert Makeup');
    expect(footer!.textContent).toContain('© 2026 Norbert Makeup');

    const rutasEsperadas = ['/', '/categorias', '/ofertas', '/nosotros', '/blog', '/contacto'];
    for (const ruta of rutasEsperadas) {
      const link = footer!.querySelector(`a[href="${ruta}"]`);
      expect(link).withContext(`Debe existir enlace hacia ${ruta}`).not.toBeNull();
    }
  });

  it('obtenerImagenProducto prioriza imagenUrl personalizada y usa fallback SVG local; ProductCatalog renderiza <img alt="..."> en cada tarjeta', () => {
    expect(
      obtenerImagenProducto({
        imagenUrl: 'https://cdn.norbert.cl/labial-custom.jpg',
        category: 'Labios',
      })
    ).toBe('https://cdn.norbert.cl/labial-custom.jpg');

    expect(obtenerImagenProducto({ imagenUrl: null, category: 'Rostro' })).toBe(
      '/images/cat-rostro.svg'
    );
    expect(obtenerImagenProducto({ imagenUrl: null, category: 'Labios' })).toBe(
      '/images/cat-labios.svg'
    );
    expect(obtenerImagenProducto({ imagenUrl: undefined, category: 'Ojos' })).toBe(
      '/images/cat-ojos.svg'
    );
    expect(obtenerImagenProducto({ imagenUrl: '', category: 'Accesorios' })).toBe(
      '/images/cat-accesorios.svg'
    );
    expect(obtenerImagenProducto({ imagenUrl: null, category: 'Cejas' })).toBe(
      '/images/cat-cejas.svg'
    );
    expect(obtenerImagenProducto({ imagenUrl: null, category: 'Edición Especial' })).toBe(
      '/images/cat-default.svg'
    );

    const productos: Product[] = [
      {
        id: '101',
        category: 'Labios',
        name: 'Labial Velvet Burdeo',
        price: '$7.990',
        stocked: true,
        stock: 10,
        imagenUrl: undefined,
      },
      {
        id: '102',
        category: 'Rostro',
        name: 'Base Satinada Pro',
        price: '$12.990',
        stocked: true,
        stock: 4,
        imagenUrl: 'https://cdn.norbert.cl/base.jpg',
      },
    ];

    const onAddSpy = jasmine.createSpy('onAddToCart');
    act(() => {
      root.render(<ProductCatalog products={productos} onAddToCart={onAddSpy} />);
    });

    const tarjetas = contenedor.querySelectorAll('.product-card-glam');
    expect(tarjetas.length).toBe(2);

    const imagenes = Array.from(contenedor.querySelectorAll<HTMLImageElement>('.product-card-glam img'));
    expect(imagenes.length).toBe(2);
    expect(imagenes[0].getAttribute('alt')).toBe('Labial Velvet Burdeo');
    expect(imagenes[0].getAttribute('src')).toBe('/images/cat-labios.svg');
    expect(imagenes[1].getAttribute('alt')).toBe('Base Satinada Pro');
    expect(imagenes[1].getAttribute('src')).toBe('https://cdn.norbert.cl/base.jpg');
  });

  it('NosotrosPage incluye estructura semántica (<section> y <article>) y video embebido responsivo', () => {
    act(() => {
      root.render(<NosotrosPage />);
    });

    const secciones = contenedor.querySelectorAll('section');
    expect(secciones.length).toBeGreaterThanOrEqual(4);
    expect(contenedor.querySelectorAll('article').length).toBeGreaterThan(0);
    expect(contenedor.textContent).toContain('Conoce el universo Norbert Makeup');

    const ratioWrapper = contenedor.querySelector('.ratio.ratio-16x9');
    expect(ratioWrapper).not.toBeNull();

    const videoEl = ratioWrapper!.querySelector('iframe, video');
    expect(videoEl).not.toBeNull();
    if (videoEl && videoEl.tagName.toLowerCase() === 'iframe') {
      expect(videoEl.getAttribute('title')).toBe('Presentación Norbert Makeup');
      expect(videoEl.getAttribute('src')).toContain('https://');
    }
  });

  it('AdminProductosSection filtra productos activos con stock crítico (<= 5) al activar el filtro', () => {
    const categoriasMock: CategoriaDto[] = [
      { id: 1, nombre: 'Rostro', descripcion: 'Rostro', activa: true },
    ];
    const productosMock: ProductoDto[] = [
      {
        id: 1,
        nombre: 'Base Stock Alto',
        marca: 'Norbert',
        descripcion: 'Normal',
        precio: 12000,
        stock: 20,
        disponible: true,
        imagenUrl: null,
        activo: true,
        categoriaId: 1,
        categoriaNombre: 'Rostro',
      },
      {
        id: 2,
        nombre: 'Corrector Stock Crítico',
        marca: 'Norbert',
        descripcion: 'Quedan pocos',
        precio: 6500,
        stock: 3,
        disponible: true,
        imagenUrl: null,
        activo: true,
        categoriaId: 1,
        categoriaNombre: 'Rostro',
      },
      {
        id: 3,
        nombre: 'Producto Inactivo Bajo',
        marca: 'Norbert',
        descripcion: 'Desactivado',
        precio: 5000,
        stock: 2,
        disponible: false,
        imagenUrl: null,
        activo: false,
        categoriaId: 1,
        categoriaNombre: 'Rostro',
      },
    ];

    act(() => {
      root.render(
        <AdminProductosSection
          productos={productosMock}
          categorias={categoriasMock}
          onProductoCreated={jasmine.createSpy('onProductoCreated')}
          onProductoUpdated={jasmine.createSpy('onProductoUpdated')}
          onProductoDeleted={jasmine.createSpy('onProductoDeleted')}
          onReloadProductos={jasmine.createSpy('onReloadProductos').and.resolveTo()}
        />
      );
    });

    const btnCritico = contenedor.querySelector<HTMLButtonElement>(
      '[data-testid="admin-filtro-stock-critico"]'
    );
    expect(btnCritico).not.toBeNull();
    expect(btnCritico!.textContent).toContain('Stock crítico (≤ 5) (1)');
    expect(btnCritico!.getAttribute('aria-pressed')).toBe('false');
    expect(contenedor.querySelectorAll('tbody tr').length).toBe(3);

    act(() => {
      btnCritico!.click();
    });

    expect(btnCritico!.getAttribute('aria-pressed')).toBe('true');
    const filasFiltradas = contenedor.querySelectorAll('tbody tr');
    expect(filasFiltradas.length).toBe(1);
    expect(filasFiltradas[0].textContent).toContain('Corrector Stock Crítico');
  });
});
