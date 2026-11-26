'use client';

import React, { use, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import ProductDetail from '../../components/ProductDetail';
import { Product, useCart } from '../../context/CartContext';
import { ApiError, productosApi } from '../../services/api';
import { mapProductoDtoToProduct } from '../../utils/mappers';

export default function ProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { addToCart } = useCart();

  const numericId = Number(id);
  const idValido = Number.isInteger(numericId) && numericId > 0;

  const [product, setProduct] = useState<Product | null>(null);
  const [cargando, setCargando] = useState<boolean>(idValido);
  const [noEncontrado, setNoEncontrado] = useState<boolean>(!idValido);
  const [error, setError] = useState<string | null>(null);

  const cargarProducto = useCallback(async () => {
    if (!idValido) {
      setNoEncontrado(true);
      setCargando(false);
      return;
    }

    setCargando(true);
    setNoEncontrado(false);
    setError(null);

    try {
      const dto = await productosApi.obtenerPorId(numericId);
      setProduct(mapProductoDtoToProduct(dto));
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNoEncontrado(true);
      } else if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('No se pudo cargar el detalle del producto.');
      }
    } finally {
      setCargando(false);
    }
  }, [idValido, numericId]);

  useEffect(() => {
    void cargarProducto();
  }, [cargarProducto]);

  return (
    <div className="container my-4">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6">
          <Link href="/" className="btn btn-outline-secondary btn-sm mb-3">
            ← Volver
          </Link>

          {cargando ? (
            <div className="p-5 rounded-4 bg-white shadow-glam text-center">
              <div
                className="spinner-border mb-3"
                role="status"
                style={{ color: '#c2185b' }}
              >
                <span className="visually-hidden">Cargando producto...</span>
              </div>
              <p className="fw-semibold mb-1">Cargando detalle del producto...</p>
              <p className="text-muted small mb-0">
                Conectando con el catálogo en línea.
              </p>
            </div>
          ) : noEncontrado ? (
            <div className="p-4 p-md-5 rounded-4 bg-white shadow-glam text-center">
              <h4 className="fw-bold mb-2" style={{ color: '#c2185b' }}>
                Producto no encontrado
              </h4>
              <p className="text-muted mb-4">
                El producto solicitado no existe o ya no se encuentra disponible.
              </p>
              <Link href="/" className="btn btn-glam px-4">
                Volver a la tienda
              </Link>
            </div>
          ) : error ? (
            <div className="alert alert-danger rounded-4 p-4" role="alert">
              <h5 className="alert-heading fw-bold">Error de conexión</h5>
              <p className="mb-3">{error}</p>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm fw-semibold"
                onClick={() => void cargarProducto()}
              >
                Reintentar
              </button>
            </div>
          ) : product ? (
            <ProductDetail product={product} onAddToCart={addToCart} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
