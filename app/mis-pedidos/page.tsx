'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../components/ProtectedRoute';
import { ApiError, boletasApi } from '../services/api';
import { BoletaDto, EstadoBoleta } from '../types/api';
import { formatearFechaCL, formatearPrecioCLP } from '../utils/mappers';

function claseBadgeEstado(estado: EstadoBoleta): string {
  switch (estado) {
    case 'PAGADA':
      return 'bg-success';
    case 'ENVIADA':
      return 'bg-info text-dark';
    case 'ENTREGADA':
      return 'bg-primary';
    case 'ANULADA':
      return 'bg-danger';
    case 'PENDIENTE':
    default:
      return 'bg-warning text-dark';
  }
}

function MisPedidosContent() {
  const [boletas, setBoletas] = useState<BoletaDto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarBoletas = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const lista = await boletasApi.listarMisBoletas();
      setBoletas(lista);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('No se pudo cargar tu historial de pedidos.');
      }
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarBoletas();
  }, [cargarBoletas]);

  return (
    <div className="container my-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
            Mis Pedidos
          </h1>
          <p className="text-muted mb-0">
            Consulta el historial y el detalle de todas tus boletas emitidas.
          </p>
        </div>
        <Link href="/" className="btn btn-outline-secondary btn-sm">
          ← Seguir comprando
        </Link>
      </div>

      {cargando ? (
        <div className="p-5 rounded-4 bg-white shadow-glam text-center">
          <div className="spinner-border mb-3" role="status" style={{ color: '#c2185b' }}>
            <span className="visually-hidden">Cargando pedidos...</span>
          </div>
          <p className="fw-semibold mb-1">Cargando tu historial de pedidos...</p>
          <p className="text-muted small mb-0">Consultando tus boletas en el servidor.</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger rounded-4 p-4" role="alert">
          <h5 className="alert-heading fw-bold">Error al cargar tus pedidos</h5>
          <p className="mb-3">{error}</p>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm fw-semibold"
            onClick={() => void cargarBoletas()}
          >
            Reintentar
          </button>
        </div>
      ) : boletas.length === 0 ? (
        <div className="p-5 rounded-4 bg-white shadow-glam text-center">
          <h4 className="fw-bold mb-2" style={{ color: '#c2185b' }}>
            Aún no has realizado pedidos
          </h4>
          <p className="text-muted mb-4">
            Cuando completes una compra, tus boletas aparecerán aquí con todo su detalle.
          </p>
          <Link href="/" className="btn btn-glam px-4 py-2" style={{ borderRadius: '25px' }}>
            Ir a la tienda
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {boletas.map((boleta) => (
            <div
              key={boleta.id}
              className="p-4 rounded-4 bg-white shadow-glam"
              data-testid={`boleta-card-${boleta.id}`}
            >
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <h5 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
                    Boleta {boleta.numeroBoleta}
                  </h5>
                  <small className="text-muted">
                    Emitida el {formatearFechaCL(boleta.fechaEmision)}
                  </small>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <span className={`badge ${claseBadgeEstado(boleta.estado)} px-3 py-2`}>
                    {boleta.estado}
                  </span>
                  <span className="fw-bold fs-5" style={{ color: '#c2185b' }}>
                    {formatearPrecioCLP(boleta.total)}
                  </span>
                </div>
              </div>

              <div className="row g-2 mb-3 small text-muted">
                <div className="col-12 col-md-6">
                  <strong>Destinatario:</strong> {boleta.nombreCliente} {boleta.apellidosCliente} (
                  {boleta.correoCliente})
                </div>
                <div className="col-12 col-md-6">
                  <strong>Despacho:</strong> {boleta.calle}
                  {boleta.departamento ? `, Depto ${boleta.departamento}` : ''}, {boleta.comuna},{' '}
                  {boleta.region}
                </div>
                {boleta.indicaciones && (
                  <div className="col-12">
                    <strong>Indicaciones:</strong> {boleta.indicaciones}
                  </div>
                )}
              </div>

              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr className="text-muted small">
                      <th>Producto</th>
                      <th className="text-center">Cantidad</th>
                      <th className="text-end">Precio unitario</th>
                      <th className="text-end">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boleta.detalles.map((detalle) => (
                      <tr key={detalle.id}>
                        <td className="fw-semibold">{detalle.productoNombre}</td>
                        <td className="text-center">{detalle.cantidad}</td>
                        <td className="text-end">{formatearPrecioCLP(detalle.precioUnitario)}</td>
                        <td className="text-end fw-semibold">
                          {formatearPrecioCLP(detalle.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MisPedidosPage() {
  return (
    <ProtectedRoute>
      <MisPedidosContent />
    </ProtectedRoute>
  );
}
