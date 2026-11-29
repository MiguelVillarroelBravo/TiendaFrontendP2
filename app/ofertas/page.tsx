'use client';

import React, { useEffect, useMemo, useState } from 'react';
import ProductCatalog from '../components/ProductCatalog';
import Cart from '../components/Cart';
import { Product, precioANumero, useCart } from '../context/CartContext';
import { ApiError, productosApi } from '../services/api';
import { mapProductoDtoToProduct } from '../utils/mappers';

type RangoPrecio = 'TODOS' | 'HASTA_5000' | 'ENTRE_5000_10000' | 'DESDE_10000';
type Orden = 'MENOR_PRECIO' | 'MAYOR_PRECIO';

const RANGOS: { valor: RangoPrecio; texto: string }[] = [
  { valor: 'TODOS', texto: 'Todos los precios' },
  { valor: 'HASTA_5000', texto: 'Hasta $5.000' },
  { valor: 'ENTRE_5000_10000', texto: '$5.000 a $10.000' },
  { valor: 'DESDE_10000', texto: 'Más de $10.000' },
];

function precioDe(producto: Product): number {
  return producto.precioNumerico ?? precioANumero(producto.price);
}

function cumpleRango(precio: number, rango: RangoPrecio): boolean {
  switch (rango) {
    case 'HASTA_5000':
      return precio <= 5000;
    case 'ENTRE_5000_10000':
      return precio > 5000 && precio <= 10000;
    case 'DESDE_10000':
      return precio > 10000;
    case 'TODOS':
    default:
      return true;
  }
}

export default function Ofertas() {
  const { cart, addToCart, removeFromCart } = useCart();

  const [productos, setProductos] = useState<Product[]>([]);
  const [rango, setRango] = useState<RangoPrecio>('TODOS');
  const [orden, setOrden] = useState<Orden>('MENOR_PRECIO');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let cancelado = false;

    productosApi
      .listar({ soloActivos: true })
      .then((listaDto) => {
        if (cancelado) return;
        setProductos(
          listaDto.filter((dto) => dto.disponible).map(mapProductoDtoToProduct)
        );
      })
      .catch((err: unknown) => {
        if (cancelado) return;
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('No se pudieron cargar los productos destacados.');
        }
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [recarga]);

  const reintentar = () => {
    setCargando(true);
    setError(null);
    setRecarga((n) => n + 1);
  };

  const productosVisibles = useMemo(() => {
    const filtrados = productos.filter((p) => cumpleRango(precioDe(p), rango));
    return [...filtrados].sort((a, b) =>
      orden === 'MENOR_PRECIO' ? precioDe(a) - precioDe(b) : precioDe(b) - precioDe(a)
    );
  }, [productos, rango, orden]);

  return (
    <div className="container my-4">
      <div className="text-center mb-4">
        <h1 className="fw-bold" style={{ color: '#c2185b' }}>
          Ofertas y Destacados
        </h1>
        <p className="text-muted mb-0">
          Productos disponibles ahora mismo, para que encuentres el que mejor se ajusta a tu presupuesto
        </p>
      </div>

      <div className="p-3 p-md-4 rounded-4 bg-white shadow-glam mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-lg-8">
            <div className="d-flex flex-wrap gap-2 align-items-center">
              <span className="small fw-semibold text-muted me-1">Precio:</span>
              {RANGOS.map((r) => (
                <button
                  key={r.valor}
                  type="button"
                  className={`btn btn-sm ${rango === r.valor ? 'btn-glam' : 'btn-outline-secondary'}`}
                  style={{ borderRadius: '20px' }}
                  onClick={() => setRango(r.valor)}
                >
                  {r.texto}
                </button>
              ))}
            </div>
          </div>
          <div className="col-12 col-lg-4">
            <label htmlFor="orden-ofertas" className="visually-hidden">
              Ordenar productos
            </label>
            <select
              id="orden-ofertas"
              className="form-select"
              value={orden}
              onChange={(e) => setOrden(e.target.value as Orden)}
            >
              <option value="MENOR_PRECIO">Ordenar: menor precio primero</option>
              <option value="MAYOR_PRECIO">Ordenar: mayor precio primero</option>
            </select>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          {cargando ? (
            <div className="p-5 rounded-4 bg-white shadow-glam text-center">
              <div className="spinner-border mb-3" role="status" style={{ color: '#c2185b' }}>
                <span className="visually-hidden">Cargando productos...</span>
              </div>
              <p className="fw-semibold mb-1">Cargando productos destacados...</p>
              <p className="text-muted small mb-0">
                Si el servidor en Render estaba inactivo, puede tardar unos segundos en responder.
              </p>
            </div>
          ) : error ? (
            <div className="alert alert-danger rounded-4 p-4" role="alert">
              <h5 className="alert-heading fw-bold">Error al cargar los productos</h5>
              <p className="mb-3">{error}</p>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm fw-semibold"
                onClick={reintentar}
              >
                Reintentar
              </button>
            </div>
          ) : (
            <>
              <p className="text-muted small mb-3">
                Mostrando {productosVisibles.length} de {productos.length} productos disponibles
              </p>
              <ProductCatalog
                titulo="Productos destacados"
                products={productosVisibles}
                onAddToCart={addToCart}
              />
            </>
          )}
        </div>

        <div className="col-lg-4">
          <Cart cart={cart} onRemoveFromCart={removeFromCart} />
        </div>
      </div>
    </div>
  );
}
