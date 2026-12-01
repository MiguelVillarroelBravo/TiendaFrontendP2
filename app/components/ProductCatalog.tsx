'use client';

import React from 'react';
import Link from 'next/link';
import { Product } from '../context/CartContext';
import { obtenerImagenProducto } from '../utils/mappers';

interface ProductCatalogProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  titulo?: string;
}

export default function ProductCatalog({
  products,
  onAddToCart,
  titulo = 'Catálogo de Productos',
}: ProductCatalogProps) {
  return (
    <div>
      <h3 className="mb-4 fw-bold" style={{ color: '#c2185b' }}>
        {titulo}
      </h3>
      {products.length === 0 ? (
        <div className="p-4 rounded-4 bg-white shadow-glam text-center text-muted">
          No se encontraron productos para los criterios seleccionados.
        </div>
      ) : (
        <div className="row g-4">
          {products.map((product) => (
            <div key={product.id} className="col-md-4">
              <div className="p-3 product-card-glam shadow-glam d-flex flex-column justify-content-between h-100">
                <div>
                  <Link href={`/producto/${product.id}`} className="d-block mb-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={obtenerImagenProducto(product)}
                      alt={product.name}
                      className="w-100 rounded-3"
                      loading="lazy"
                      style={{ height: '165px', objectFit: 'cover', backgroundColor: '#fff9fa' }}
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.src.endsWith('/images/cat-default.svg')) {
                          img.src = '/images/cat-default.svg';
                        }
                      }}
                    />
                  </Link>
                  <span className="badge badge-gold mb-2">{product.category}</span>
                  <Link href={`/producto/${product.id}`} className="text-decoration-none text-dark">
                    <h5 className="fw-bold fs-6 mt-1 mb-1">{product.name}</h5>
                  </Link>
                  {product.marca && (
                    <p className="text-muted small mb-1">{product.marca}</p>
                  )}
                  <p className="fw-bold fs-5 mb-1" style={{ color: '#c2185b' }}>{product.price}</p>
                  {typeof product.stock === 'number' && (
                    <p className={`small mb-2 ${product.stocked ? 'text-success' : 'text-danger'}`}>
                      {product.stocked ? `Stock: ${product.stock}` : 'Sin stock'}
                    </p>
                  )}
                </div>
                <button
                  className={`btn w-100 py-2 ${product.stocked ? 'btn-glam' : 'btn-secondary'}`}
                  disabled={!product.stocked}
                  onClick={() => onAddToCart(product)}
                  style={{ borderRadius: '25px' }}
                >
                  {product.stocked ? ' Añadir al Carrito' : 'Agotado'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
