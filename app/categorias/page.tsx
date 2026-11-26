'use client';

import React, { useCallback, useEffect, useState } from 'react';
import ProductCatalog from '../components/ProductCatalog';
import Cart from '../components/Cart';
import { Product, useCart } from '../context/CartContext';
import { ApiError, categoriasApi, productosApi } from '../services/api';
import { CategoriaDto } from '../types/api';
import { mapProductoDtoToProduct } from '../utils/mappers';

export default function Categorias() {
  const { cart, addToCart, removeFromCart } = useCart();

  const [categorias, setCategorias] = useState<CategoriaDto[]>([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<number | null>(null);
  const [productos, setProductos] = useState<Product[]>([]);

  const [cargandoCategorias, setCargandoCategorias] = useState(true);
  const [cargandoProductos, setCargandoProductos] = useState(true);
  const [errorCategorias, setErrorCategorias] = useState<string | null>(null);
  const [errorProductos, setErrorProductos] = useState<string | null>(null);

  const cargarCategorias = useCallback(async () => {
    setCargandoCategorias(true);
    setErrorCategorias(null);
    try {
      const lista = await categoriasApi.listar(true);
      setCategorias(lista);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorCategorias(err.message);
      } else {
        setErrorCategorias('No se pudieron cargar las categorías.');
      }
    } finally {
      setCargandoCategorias(false);
    }
  }, []);

  const cargarProductos = useCallback(async () => {
    setCargandoProductos(true);
    setErrorProductos(null);
    try {
      const listaDto = await productosApi.listar({
        categoriaId: categoriaSeleccionada ?? undefined,
        soloActivos: true,
      });
      setProductos(listaDto.map(mapProductoDtoToProduct));
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorProductos(err.message);
      } else {
        setErrorProductos('No se pudieron cargar los productos de esta categoría.');
      }
    } finally {
      setCargandoProductos(false);
    }
  }, [categoriaSeleccionada]);

  useEffect(() => {
    void cargarCategorias();
  }, [cargarCategorias]);

  useEffect(() => {
    void cargarProductos();
  }, [cargarProductos]);

  const categoriaActiva =
    categoriaSeleccionada !== null
      ? categorias.find((c) => c.id === categoriaSeleccionada) ?? null
      : null;

  return (
    <div className="container my-4">
      <div className="text-center mb-4">
        <h1 className="fw-bold" style={{ color: '#c2185b' }}>
          Catálogo por Categorías
        </h1>
        <p className="text-muted mb-0">
          Explora nuestros productos de maquillaje organizados por categoría
        </p>
      </div>

      <div className="mb-4">
        {cargandoCategorias ? (
          <div className="p-4 rounded-4 bg-white shadow-glam text-center">
            <div
              className="spinner-border spinner-border-sm me-2"
              role="status"
              style={{ color: '#c2185b' }}
            />
            <span className="text-muted">Cargando categorías...</span>
          </div>
        ) : errorCategorias ? (
          <div className="alert alert-danger rounded-4 p-3 d-flex justify-content-between align-items-center" role="alert">
            <span>{errorCategorias}</span>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm fw-semibold"
              onClick={() => void cargarCategorias()}
            >
              Reintentar
            </button>
          </div>
        ) : (
          <div className="row g-3">
            <div className="col-6 col-md-4 col-lg-3">
              <button
                type="button"
                onClick={() => setCategoriaSeleccionada(null)}
                className={`w-100 h-100 text-start p-3 rounded-4 border-0 shadow-glam ${
                  categoriaSeleccionada === null ? 'btn-glam' : 'bg-white text-dark'
                }`}
              >
                <div className="fw-bold">Todas las categorías</div>
                <small className={categoriaSeleccionada === null ? 'text-white-50' : 'text-muted'}>
                  Ver catálogo completo
                </small>
              </button>
            </div>
            {categorias.map((cat) => {
              const seleccionada = categoriaSeleccionada === cat.id;
              return (
                <div key={cat.id} className="col-6 col-md-4 col-lg-3">
                  <button
                    type="button"
                    onClick={() => setCategoriaSeleccionada(cat.id)}
                    className={`w-100 h-100 text-start p-3 rounded-4 border-0 shadow-glam ${
                      seleccionada ? 'btn-glam' : 'bg-white text-dark'
                    }`}
                  >
                    <div className="fw-bold">{cat.nombre}</div>
                    {cat.descripcion && (
                      <small
                        className={`d-block text-truncate ${
                          seleccionada ? 'text-white-50' : 'text-muted'
                        }`}
                      >
                        {cat.descripcion}
                      </small>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {categoriaActiva && (
        <div className="p-3 rounded-4 bg-white shadow-glam mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <span className="badge badge-gold me-2">Categoría activa</span>
            <strong style={{ color: '#c2185b' }}>{categoriaActiva.nombre}</strong>
            {categoriaActiva.descripcion && (
              <span className="text-muted small ms-2">— {categoriaActiva.descripcion}</span>
            )}
          </div>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => setCategoriaSeleccionada(null)}
          >
            Ver todas
          </button>
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-8">
          {cargandoProductos ? (
            <div className="p-5 rounded-4 bg-white shadow-glam text-center">
              <div
                className="spinner-border mb-3"
                role="status"
                style={{ color: '#c2185b' }}
              >
                <span className="visually-hidden">Cargando productos...</span>
              </div>
              <p className="fw-semibold mb-1">Cargando productos...</p>
              <p className="text-muted small mb-0">
                Si el servidor en Render estaba inactivo, puede tardar unos segundos en responder.
              </p>
            </div>
          ) : errorProductos ? (
            <div className="alert alert-danger rounded-4 p-4" role="alert">
              <h5 className="alert-heading fw-bold">Error al cargar productos</h5>
              <p className="mb-3">{errorProductos}</p>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm fw-semibold"
                onClick={() => void cargarProductos()}
              >
                Reintentar
              </button>
            </div>
          ) : (
            <ProductCatalog products={productos} onAddToCart={addToCart} />
          )}
        </div>

        <div className="col-lg-4">
          <Cart cart={cart} onRemoveFromCart={removeFromCart} />
        </div>
      </div>
    </div>
  );
}
