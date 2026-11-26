'use client';

import React, { useCallback, useEffect, useState } from 'react';
import ProductCatalog from './components/ProductCatalog';
import Cart from './components/Cart';
import { Product, useCart } from './context/CartContext';
import { ApiError, categoriasApi, productosApi } from './services/api';
import { CategoriaDto } from './types/api';
import { mapProductoDtoToProduct } from './utils/mappers';

export default function Home() {
  const { cart, addToCart, removeFromCart } = useCart();

  const [categorias, setCategorias] = useState<CategoriaDto[]>([]);
  const [productos, setProductos] = useState<Product[]>([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<number | null>(null);
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [busquedaAplicada, setBusquedaAplicada] = useState('');

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarCategorias = useCallback(async () => {
    try {
      const lista = await categoriasApi.listar(true);
      setCategorias(lista);
    } catch {
      // Las categorías son opcionales si falla su carga aislada; el error principal lo maneja el catálogo
    }
  }, []);

  const cargarProductos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const listaDto = await productosApi.listar({
        categoriaId: categoriaSeleccionada ?? undefined,
        buscar: busquedaAplicada || undefined,
        soloActivos: true,
      });
      setProductos(listaDto.map(mapProductoDtoToProduct));
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('No se pudo cargar el catálogo de productos.');
      }
    } finally {
      setCargando(false);
    }
  }, [categoriaSeleccionada, busquedaAplicada]);

  useEffect(() => {
    void cargarCategorias();
  }, [cargarCategorias]);

  useEffect(() => {
    void cargarProductos();
  }, [cargarProductos]);

  const handleBuscarSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusquedaAplicada(textoBusqueda.trim());
  };

  const handleLimpiarFiltros = () => {
    setTextoBusqueda('');
    setBusquedaAplicada('');
    setCategoriaSeleccionada(null);
  };

  const handleReintentar = () => {
    void cargarCategorias();
    void cargarProductos();
  };

  return (
    <div className="container my-4">
      <h1 className="fw-bold mb-4 text-center">Tienda de Maquillaje - Norbert Makeup</h1>

      <div className="p-3 p-md-4 rounded-4 bg-white shadow-glam mb-4">
        <form onSubmit={handleBuscarSubmit} className="row g-2 align-items-center mb-3">
          <div className="col-12 col-md-8">
            <input
              type="search"
              className="form-control"
              placeholder="Buscar productos por nombre o marca..."
              aria-label="Buscar productos"
              value={textoBusqueda}
              onChange={(e) => setTextoBusqueda(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-2">
            <button type="submit" className="btn btn-glam w-100">
              Buscar
            </button>
          </div>
          <div className="col-6 col-md-2">
            <button
              type="button"
              className="btn btn-outline-secondary w-100"
              onClick={handleLimpiarFiltros}
              disabled={!textoBusqueda && !busquedaAplicada && categoriaSeleccionada === null}
            >
              Limpiar
            </button>
          </div>
        </form>

        <div className="d-flex flex-wrap gap-2 align-items-center">
          <span className="small fw-semibold text-muted me-1">Categorías:</span>
          <button
            type="button"
            className={`btn btn-sm ${
              categoriaSeleccionada === null ? 'btn-glam' : 'btn-outline-secondary'
            }`}
            style={{ borderRadius: '20px' }}
            onClick={() => setCategoriaSeleccionada(null)}
          >
            Todas
          </button>
          {categorias.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`btn btn-sm ${
                categoriaSeleccionada === cat.id ? 'btn-glam' : 'btn-outline-secondary'
              }`}
              style={{ borderRadius: '20px' }}
              onClick={() => setCategoriaSeleccionada(cat.id)}
            >
              {cat.nombre}
            </button>
          ))}
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-8">
          {cargando ? (
            <div className="p-5 rounded-4 bg-white shadow-glam text-center">
              <div
                className="spinner-border mb-3"
                role="status"
                style={{ color: '#c2185b' }}
              >
                <span className="visually-hidden">Cargando productos...</span>
              </div>
              <p className="fw-semibold mb-1">Cargando catálogo de productos...</p>
              <p className="text-muted small mb-0">
                Si el servidor en Render estaba en reposo, la primera respuesta puede demorar unos segundos.
              </p>
            </div>
          ) : error ? (
            <div className="alert alert-danger rounded-4 p-4 shadow-sm" role="alert">
              <h5 className="alert-heading fw-bold">Error al cargar el catálogo</h5>
              <p className="mb-3">{error}</p>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm fw-semibold"
                onClick={handleReintentar}
              >
                Reintentar
              </button>
            </div>
          ) : (
            <ProductCatalog products={productos} onAddToCart={addToCart} />
          )}
        </div>

        <div className="col-md-4">
          <Cart cart={cart} onRemoveFromCart={removeFromCart} />
        </div>
      </div>
    </div>
  );
}
