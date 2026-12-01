'use client';

import React, { useState } from 'react';
import { Product } from '../context/CartContext';
import { obtenerImagenProducto } from '../utils/mappers';

interface ProductDetailProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export default function ProductDetail({ product, onAddToCart }: ProductDetailProps) {
  const [agregado, setAgregado] = useState(false);

  const handleClick = () => {
    onAddToCart(product);
    setAgregado(true);
  };

  return (
    <div className="p-4 rounded-4 bg-white shadow-glam">
      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
        <span className="badge badge-gold">{product.category}</span>
        {product.marca && (
          <span className="badge bg-light text-dark border">{product.marca}</span>
        )}
      </div>

      <div className="mb-3 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={obtenerImagenProducto(product)}
          alt={product.name}
          className="img-fluid rounded-3"
          loading="lazy"
          style={{ maxHeight: '280px', objectFit: 'cover', backgroundColor: '#fff9fa' }}
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.src.endsWith('/images/cat-default.svg')) {
              img.src = '/images/cat-default.svg';
            }
          }}
        />
      </div>

      <h2 className="fw-bold">{product.name}</h2>

      {product.marca && (
        <p className="text-muted small mb-2">
          Marca: <strong>{product.marca}</strong>
        </p>
      )}

      <p className="fw-bold fs-3 mb-2" style={{ color: '#c2185b' }}>{product.price}</p>

      {product.descripcion && (
        <p className="text-secondary mb-3">{product.descripcion}</p>
      )}

      <div className="mb-3">
        <p className={`mb-1 fw-semibold ${product.stocked ? 'text-success' : 'text-danger'}`}>
          {product.stocked ? 'Disponible' : 'Agotado'}
        </p>
        {typeof product.stock === 'number' && (
          <p className="text-muted small mb-0">
            Stock disponible: {product.stock}{' '}
            {product.stock === 1 ? 'unidad' : 'unidades'}
          </p>
        )}
      </div>

      {agregado && (
        <div className="alert alert-success py-2" role="alert">
          Producto añadido al carrito
        </div>
      )}

      <button
        className={`btn w-100 py-2 ${product.stocked ? 'btn-glam' : 'btn-secondary'}`}
        style={{ borderRadius: '25px' }}
        disabled={!product.stocked}
        onClick={handleClick}
      >
        {product.stocked ? 'Añadir al Carrito' : 'Agotado'}
      </button>
    </div>
  );
}
