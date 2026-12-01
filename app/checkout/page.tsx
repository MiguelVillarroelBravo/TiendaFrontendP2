'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import CheckoutForm from '../components/CheckoutForm';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ApiError, boletasApi } from '../services/api';
import { BoletaCreatePayload, BoletaDto } from '../types/api';
import {
  agruparItemsCarrito,
  formatearFechaCL,
  formatearPrecioCLP,
} from '../utils/mappers';
import { DatosCheckout } from '../utils/validaciones';

export default function Checkout() {
  const { cart, total, clearCart } = useCart();
  const { user, isAuthenticated, isLoading } = useAuth();

  const [boleta, setBoleta] = useState<BoletaDto | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [erroresValidacion, setErroresValidacion] = useState<Record<string, string> | null>(null);

  const handleSubmit = async (datos: DatosCheckout) => {
    if (procesando) return;

    const items = agruparItemsCarrito(cart);
    if (items.length === 0) {
      setErrorGeneral('No hay productos válidos en tu carrito para procesar la compra.');
      return;
    }

    const payload: BoletaCreatePayload = {
      nombreCliente: datos.nombre.trim(),
      apellidosCliente: datos.apellidos.trim(),
      correoCliente: datos.correo.trim(),
      calle: datos.calle.trim(),
      ...(datos.departamento.trim() ? { departamento: datos.departamento.trim() } : {}),
      region: datos.region,
      comuna: datos.comuna,
      ...(datos.indicaciones.trim() ? { indicaciones: datos.indicaciones.trim() } : {}),
      items,
    };

    setProcesando(true);
    setErrorGeneral(null);
    setErroresValidacion(null);

    try {
      const boletaCreada = await boletasApi.crear(payload);
      setBoleta(boletaCreada);
      clearCart();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorGeneral(err.message);
        setErroresValidacion(err.validationErrors ?? null);
      } else {
        setErrorGeneral('Ocurrió un error inesperado al procesar tu compra. Intenta nuevamente.');
      }
    } finally {
      setProcesando(false);
    }
  };

  // Vista de comprobante oficial emitido por el backend (201 Created)
  if (boleta) {
    return (
      <div className="container my-4">
        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-8">
            <div className="p-4 p-md-5 rounded-4 bg-white shadow-glam">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <h2 className="fw-bold text-success mb-1">✓ Compra realizada con éxito</h2>
                  <p className="text-muted mb-0">
                    Boleta N° <strong data-testid="boleta-numero">{boleta.numeroBoleta}</strong>
                  </p>
                </div>
                <span className="badge bg-success fs-6 px-3 py-2" data-testid="boleta-estado">
                  {boleta.estado}
                </span>
              </div>

              <hr style={{ borderColor: '#f8bbd0' }} />

              <div className="row g-3 mb-4 small">
                <div className="col-12 col-md-6">
                  <div className="text-muted">Fecha de emisión</div>
                  <div className="fw-semibold">{formatearFechaCL(boleta.fechaEmision)}</div>
                </div>
                <div className="col-12 col-md-6">
                  <div className="text-muted">Cliente</div>
                  <div className="fw-semibold">
                    {boleta.nombreCliente} {boleta.apellidosCliente}
                  </div>
                  <div>{boleta.correoCliente}</div>
                </div>
                <div className="col-12">
                  <div className="text-muted">Dirección de despacho</div>
                  <div className="fw-semibold">
                    {boleta.calle}
                    {boleta.departamento ? `, Depto ${boleta.departamento}` : ''}, {boleta.comuna},{' '}
                    {boleta.region}
                  </div>
                  {boleta.indicaciones && (
                    <div className="text-muted mt-1">Indicaciones: {boleta.indicaciones}</div>
                  )}
                </div>
              </div>

              <div className="table-responsive mb-3">
                <table className="table table-sm align-middle">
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

              <div
                className="p-3 rounded-3 d-flex justify-content-between align-items-center mb-4"
                style={{ backgroundColor: '#fff9fa', border: '1px solid #f8bbd0' }}
              >
                <span className="fw-bold fs-5">Total pagado</span>
                <span className="fw-bold fs-4" style={{ color: '#c2185b' }}>
                  {formatearPrecioCLP(boleta.total)}
                </span>
              </div>

              <div className="d-flex flex-column flex-sm-row gap-2 no-print">
                <button
                  type="button"
                  className="btn btn-outline-primary flex-fill py-2"
                  style={{ borderRadius: '25px' }}
                  onClick={() => window.print()}
                >
                  Imprimir boleta (PDF)
                </button>
                <Link
                  href="/mis-pedidos"
                  className="btn btn-glam flex-fill py-2"
                  style={{ borderRadius: '25px' }}
                >
                  Ver Mis Pedidos
                </Link>
                <Link
                  href="/"
                  className="btn btn-outline-secondary flex-fill py-2"
                  style={{ borderRadius: '25px' }}
                >
                  Seguir comprando
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Carrito vacío
  if (cart.length === 0) {
    return (
      <div className="container my-5 text-center">
        <div className="p-5 rounded-4 bg-white shadow-glam mx-auto" style={{ maxWidth: '520px' }}>
          <h3 className="fw-bold mb-2" style={{ color: '#c2185b' }}>
            Tu carrito está vacío
          </h3>
          <p className="text-muted mb-4">
            Agrega tus productos favoritos antes de continuar al pago.
          </p>
          <Link href="/" className="btn btn-glam px-4 py-2" style={{ borderRadius: '25px' }}>
            Ir a la tienda
          </Link>
        </div>
      </div>
    );
  }

  const resumenCarrito = (
    <div className="p-4 rounded-4 bg-white shadow-glam">
      <h5 className="fw-bold mb-3" style={{ color: '#c2185b' }}>
        Resumen del carrito
      </h5>
      <ul className="list-group list-group-flush mb-3">
        {cart.map((item, i) => (
          <li key={i} className="list-group-item d-flex justify-content-between px-0">
            <span>{item.name}</span>
            <span className="fw-semibold">{item.price}</span>
          </li>
        ))}
      </ul>
      <div className="d-flex justify-content-between align-items-center pt-2 border-top">
        <span className="fw-bold">Total:</span>
        <span className="fw-bold fs-5" style={{ color: '#c2185b' }}>
          {formatearPrecioCLP(total)}
        </span>
      </div>
    </div>
  );

  // Verificando sesión
  if (isLoading) {
    return (
      <div className="container my-5 text-center">
        <div className="p-5 rounded-4 bg-white shadow-glam mx-auto" style={{ maxWidth: '520px' }}>
          <div className="spinner-border mb-3" role="status" style={{ color: '#c2185b' }}>
            <span className="visually-hidden">Verificando sesión...</span>
          </div>
          <p className="mb-0 text-muted fw-semibold">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  // Invitado: exige iniciar sesión o registrarse conservando el carrito intacto
  if (!isAuthenticated) {
    return (
      <div className="container my-4">
        <div className="row g-4">
          <div className="col-12 col-lg-5 order-lg-2">{resumenCarrito}</div>
          <div className="col-12 col-lg-7 order-lg-1">
            <div className="p-4 p-md-5 rounded-4 bg-white shadow-glam text-center">
              <h3 className="fw-bold mb-2" style={{ color: '#c2185b' }}>
                Inicia sesión o regístrate para finalizar tu compra
              </h3>
              <p className="text-muted mb-4">
                Tu carrito se mantendrá guardado. Necesitas una cuenta activa para emitir tu boleta
                y hacer seguimiento de tus pedidos.
              </p>
              <div className="d-flex flex-column flex-sm-row justify-content-center gap-3">
                <Link
                  href="/login"
                  className="btn btn-glam px-4 py-2"
                  style={{ borderRadius: '25px' }}
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/registro"
                  className="btn btn-outline-secondary px-4 py-2"
                  style={{ borderRadius: '25px' }}
                >
                  Registrarse
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container my-4">
      <div className="row g-4">
        <div className="col-12 col-lg-5 order-lg-2">{resumenCarrito}</div>
        <div className="col-12 col-lg-7 order-lg-1">
          {errorGeneral && (
            <div className="alert alert-danger rounded-4 mb-3" role="alert">
              <div className="fw-bold mb-1">No se pudo completar tu compra</div>
              <div>{errorGeneral}</div>
              {erroresValidacion && Object.keys(erroresValidacion).length > 0 && (
                <ul className="mb-0 mt-2 small">
                  {Object.entries(erroresValidacion).map(([campo, mensaje]) => (
                    <li key={campo}>
                      <strong>{campo}:</strong> {mensaje}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <CheckoutForm
            total={total}
            onSubmitForm={handleSubmit}
            isSubmitting={procesando}
            defaultValues={
              user
                ? {
                    nombre: user.nombre || '',
                    apellidos: user.apellido || '',
                    correo: user.correo || '',
                    calle: user.direccion || '',
                  }
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}
