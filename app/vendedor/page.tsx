'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import { boletasApi, productosApi } from '../services/api';
import { BoletaDto, EstadoBoleta, ProductoDto } from '../types/api';
import {
  claseBadgeEstado,
  ESTADOS_BOLETA,
  formatearDireccionBoleta,
  formatearFechaCL,
  formatearMensajeApiError,
  formatearPrecioCLP,
} from '../utils/mappers';

type TabVendedor = 'productos' | 'ordenes';

function estadoProductoInfo(producto: ProductoDto): {
  etiqueta: 'Disponible' | 'Agotado' | 'Inactivo';
  clase: string;
} {
  if (!producto.activo) {
    return { etiqueta: 'Inactivo', clase: 'status-badge-out' };
  }
  if (producto.stock <= 0 || !producto.disponible) {
    return { etiqueta: 'Agotado', clase: 'status-badge-out' };
  }
  if (producto.stock <= 5) {
    return { etiqueta: 'Disponible', clase: 'status-badge-low' };
  }
  return { etiqueta: 'Disponible', clase: 'status-badge-ok' };
}

function VendedorContent() {
  const [tabActiva, setTabActiva] = useState<TabVendedor>('productos');

  // Productos (solo lectura)
  const [productos, setProductos] = useState<ProductoDto[]>([]);
  const [cargandoProductos, setCargandoProductos] = useState(true);
  const [errorProductos, setErrorProductos] = useState<string | null>(null);
  const [busquedaProducto, setBusquedaProducto] = useState('');
  const [productoSeleccionado, setProductoSeleccionado] = useState<ProductoDto | null>(null);

  // Órdenes / Boletas (solo lectura)
  const [boletas, setBoletas] = useState<BoletaDto[]>([]);
  const [cargandoBoletas, setCargandoBoletas] = useState(true);
  const [errorBoletas, setErrorBoletas] = useState<string | null>(null);
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoBoleta | ''>('');
  const [boletaSeleccionada, setBoletaSeleccionada] = useState<BoletaDto | null>(null);

  const cargarProductos = useCallback(async () => {
    setCargandoProductos(true);
    setErrorProductos(null);
    try {
      const lista = await productosApi.listar();
      setProductos(lista);
    } catch (err) {
      setErrorProductos(
        formatearMensajeApiError(err, 'No se pudo cargar el listado de productos.')
      );
    } finally {
      setCargandoProductos(false);
    }
  }, []);

  const cargarBoletas = useCallback(async (estado: EstadoBoleta | '') => {
    setCargandoBoletas(true);
    setErrorBoletas(null);
    try {
      const lista = await boletasApi.listarTodas(estado || undefined);
      setBoletas(lista);
      setBoletaSeleccionada((actual) =>
        actual ? lista.find((b) => b.id === actual.id) ?? null : null
      );
    } catch (err) {
      setErrorBoletas(
        formatearMensajeApiError(err, 'No se pudo cargar el listado de órdenes.')
      );
    } finally {
      setCargandoBoletas(false);
    }
  }, []);

  useEffect(() => {
    void cargarProductos();
  }, [cargarProductos]);

  useEffect(() => {
    void cargarBoletas(estadoFiltro);
  }, [cargarBoletas, estadoFiltro]);

  const productosFiltrados = useMemo(() => {
    const termino = busquedaProducto.trim().toLowerCase();
    if (!termino) return productos;
    return productos.filter((p) => {
      const nombre = p.nombre.toLowerCase();
      const marca = (p.marca ?? '').toLowerCase();
      const categoria = (p.categoriaNombre ?? '').toLowerCase();
      return (
        nombre.includes(termino) ||
        marca.includes(termino) ||
        categoria.includes(termino)
      );
    });
  }, [productos, busquedaProducto]);

  return (
    <div className="container my-4">
      <div className="panel-header-glam d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <span className="badge badge-gold mb-2">Solo lectura</span>
          <h1 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
            Panel Vendedor
          </h1>
          <p className="text-muted mb-0">
            Consulta el inventario de productos y el detalle de las órdenes registradas.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2 small text-muted">
          <span className="badge bg-white text-dark border px-3 py-2">
            Productos: <strong>{productos.length}</strong>
          </span>
          <span className="badge bg-white text-dark border px-3 py-2">
            Órdenes: <strong>{boletas.length}</strong>
          </span>
        </div>
      </div>

      {/* Únicamente 2 pestañas permitidas para Vendedor */}
      <div
        className="d-flex flex-wrap gap-2 mb-4"
        role="tablist"
        aria-label="Secciones del panel vendedor"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tabActiva === 'productos'}
          data-testid="vendedor-tab-productos"
          className={`btn px-4 py-2 ${
            tabActiva === 'productos' ? 'btn-glam' : 'btn-outline-secondary fw-semibold'
          }`}
          onClick={() => setTabActiva('productos')}
        >
          Productos ({productos.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tabActiva === 'ordenes'}
          data-testid="vendedor-tab-ordenes"
          className={`btn px-4 py-2 ${
            tabActiva === 'ordenes' ? 'btn-glam' : 'btn-outline-secondary fw-semibold'
          }`}
          onClick={() => setTabActiva('ordenes')}
        >
          Órdenes ({boletas.length})
        </button>
      </div>

      {tabActiva === 'productos' && (
        <section
          aria-label="Listado de productos"
          className="p-3 p-md-4 rounded-4 bg-white shadow-glam"
          data-testid="vendedor-seccion-productos"
        >
          <div className="row g-3 align-items-center mb-4">
            <div className="col-12 col-md-7">
              <input
                type="search"
                className="form-control"
                placeholder="Buscar por nombre, marca o categoría..."
                aria-label="Buscar productos"
                data-testid="vendedor-buscar-producto"
                value={busquedaProducto}
                onChange={(e) => setBusquedaProducto(e.target.value)}
              />
            </div>
            <div className="col-12 col-md-5 text-md-end">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm fw-semibold btn-responsive-auto"
                onClick={() => void cargarProductos()}
              >
                Actualizar listado
              </button>
            </div>
          </div>

          {cargandoProductos ? (
            <div className="text-center py-5">
              <div className="spinner-border mb-2" role="status" style={{ color: '#c2185b' }}>
                <span className="visually-hidden">Cargando productos...</span>
              </div>
              <p className="text-muted mb-0">Cargando productos...</p>
            </div>
          ) : errorProductos ? (
            <div className="alert alert-danger" role="alert">
              <p className="mb-2">{errorProductos}</p>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => void cargarProductos()}
              >
                Reintentar
              </button>
            </div>
          ) : productosFiltrados.length === 0 ? (
            <div className="text-center py-4 text-muted">
              No se encontraron productos para el criterio ingresado.
            </div>
          ) : (
            <div className="table-responsive table-wrapper-glam">
              <table className="table table-hover table-glam">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Marca</th>
                    <th>Categoría</th>
                    <th className="text-end">Precio</th>
                    <th className="text-center">Stock</th>
                    <th className="text-center">Estado</th>
                    <th className="text-end">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {productosFiltrados.map((producto) => {
                    const estado = estadoProductoInfo(producto);
                    return (
                      <tr key={producto.id}>
                        <td className="text-muted">#{producto.id}</td>
                        <td className="fw-semibold">{producto.nombre}</td>
                        <td>{producto.marca || '—'}</td>
                        <td>{producto.categoriaNombre}</td>
                        <td className="text-end fw-semibold">
                          {formatearPrecioCLP(producto.precio)}
                        </td>
                        <td className="text-center">{producto.stock}</td>
                        <td className="text-center">
                          <span className={estado.clase}>{estado.etiqueta}</span>
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm fw-semibold"
                            data-testid={`vendedor-producto-detalle-${producto.id}`}
                            onClick={() => setProductoSeleccionado(producto)}
                          >
                            Ver detalle
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {productoSeleccionado && (
            <div
              className="mt-4 p-4 rounded-4 border bg-light"
              data-testid="vendedor-producto-detail-panel"
            >
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <span className="badge badge-gold mb-1">
                    Producto #{productoSeleccionado.id}
                  </span>
                  <h4 className="fw-bold mb-0" style={{ color: '#c2185b' }}>
                    {productoSeleccionado.nombre}
                  </h4>
                </div>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setProductoSeleccionado(null)}
                >
                  Cerrar detalle
                </button>
              </div>

              <div className="row g-3 small">
                <div className="col-12 col-md-4">
                  <strong>Marca:</strong> {productoSeleccionado.marca || 'Sin marca'}
                </div>
                <div className="col-12 col-md-4">
                  <strong>Categoría:</strong> {productoSeleccionado.categoriaNombre}
                </div>
                <div className="col-12 col-md-4">
                  <strong>Estado:</strong>{' '}
                  <span className={estadoProductoInfo(productoSeleccionado).clase}>
                    {estadoProductoInfo(productoSeleccionado).etiqueta}
                  </span>
                </div>
                <div className="col-12 col-md-4">
                  <strong>Precio:</strong> {formatearPrecioCLP(productoSeleccionado.precio)}
                </div>
                <div className="col-12 col-md-4">
                  <strong>Stock disponible:</strong> {productoSeleccionado.stock} unidades
                </div>
                <div className="col-12">
                  <strong>Descripción:</strong>{' '}
                  {productoSeleccionado.descripcion || 'Sin descripción registrada.'}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {tabActiva === 'ordenes' && (
        <section
          aria-label="Listado de órdenes"
          className="p-3 p-md-4 rounded-4 bg-white shadow-glam"
          data-testid="vendedor-seccion-ordenes"
        >
          <div className="row g-3 align-items-center mb-4">
            <div className="col-12 col-md-6 d-flex flex-column flex-sm-row align-items-sm-center gap-2">
              <label
                htmlFor="vendedor-filtro-estado"
                className="fw-semibold small text-nowrap mb-0"
              >
                Filtrar por estado:
              </label>
              <select
                id="vendedor-filtro-estado"
                className="form-select form-select-sm"
                data-testid="vendedor-filtro-estado"
                value={estadoFiltro}
                onChange={(e) => setEstadoFiltro(e.target.value as EstadoBoleta | '')}
              >
                <option value="">Todas</option>
                {ESTADOS_BOLETA.map((estado) => (
                  <option key={estado} value={estado}>
                    {estado}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-6 text-md-end">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm fw-semibold btn-responsive-auto"
                onClick={() => void cargarBoletas(estadoFiltro)}
              >
                Actualizar órdenes
              </button>
            </div>
          </div>

          {cargandoBoletas ? (
            <div className="text-center py-5">
              <div className="spinner-border mb-2" role="status" style={{ color: '#c2185b' }}>
                <span className="visually-hidden">Cargando órdenes...</span>
              </div>
              <p className="text-muted mb-0">Cargando órdenes...</p>
            </div>
          ) : errorBoletas ? (
            <div className="alert alert-danger" role="alert">
              <p className="mb-2">{errorBoletas}</p>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => void cargarBoletas(estadoFiltro)}
              >
                Reintentar
              </button>
            </div>
          ) : boletas.length === 0 ? (
            <div className="text-center py-4 text-muted">
              No hay órdenes registradas para el filtro seleccionado.
            </div>
          ) : (
            <div className="table-responsive table-wrapper-glam">
              <table className="table table-hover table-glam">
                <thead>
                  <tr>
                    <th>N° Boleta</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Correo</th>
                    <th className="text-center">Estado</th>
                    <th className="text-end">Total</th>
                    <th className="text-end">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {boletas.map((boleta) => (
                    <tr key={boleta.id}>
                      <td className="fw-semibold">{boleta.numeroBoleta}</td>
                      <td className="small text-muted">
                        {formatearFechaCL(boleta.fechaEmision)}
                      </td>
                      <td>
                        {boleta.nombreCliente} {boleta.apellidosCliente}
                      </td>
                      <td className="small">{boleta.correoCliente}</td>
                      <td className="text-center">
                        <span className={`badge ${claseBadgeEstado(boleta.estado)}`}>
                          {boleta.estado}
                        </span>
                      </td>
                      <td className="text-end fw-semibold">
                        {formatearPrecioCLP(boleta.total)}
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm fw-semibold"
                          data-testid={`vendedor-boleta-detalle-${boleta.id}`}
                          onClick={() => setBoletaSeleccionada(boleta)}
                        >
                          Ver detalle
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {boletaSeleccionada && (
            <div
              className="mt-4 p-4 rounded-4 border bg-light"
              data-testid="vendedor-boleta-detail-panel"
            >
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <span className="badge badge-gold mb-1">Detalle de orden</span>
                  <h4 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
                    Boleta {boletaSeleccionada.numeroBoleta}
                  </h4>
                  <small className="text-muted">
                    Emitida el {formatearFechaCL(boletaSeleccionada.fechaEmision)}
                  </small>
                </div>
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <span className={`badge ${claseBadgeEstado(boletaSeleccionada.estado)} px-3 py-2`}>
                    {boletaSeleccionada.estado}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setBoletaSeleccionada(null)}
                  >
                    Cerrar detalle
                  </button>
                </div>
              </div>

              <div className="row g-2 small mb-3">
                <div className="col-12 col-md-6">
                  <strong>Cliente:</strong> {boletaSeleccionada.nombreCliente}{' '}
                  {boletaSeleccionada.apellidosCliente} ({boletaSeleccionada.correoCliente})
                </div>
                <div className="col-12 col-md-6">
                  <strong>Despacho:</strong> {formatearDireccionBoleta(boletaSeleccionada)}
                </div>
                {boletaSeleccionada.indicaciones && (
                  <div className="col-12">
                    <strong>Indicaciones:</strong> {boletaSeleccionada.indicaciones}
                  </div>
                )}
              </div>

              <div className="table-responsive table-wrapper-glam">
                <table className="table table-sm table-glam bg-white mb-0">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th className="text-center">Cantidad</th>
                      <th className="text-end">Precio unitario</th>
                      <th className="text-end">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boletaSeleccionada.detalles.map((detalle) => (
                      <tr key={detalle.id}>
                        <td className="fw-semibold">{detalle.productoNombre}</td>
                        <td className="text-center">{detalle.cantidad}</td>
                        <td className="text-end">
                          {formatearPrecioCLP(detalle.precioUnitario)}
                        </td>
                        <td className="text-end fw-semibold">
                          {formatearPrecioCLP(detalle.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th colSpan={3} className="text-end">
                        Total orden:
                      </th>
                      <th className="text-end" style={{ color: '#c2185b' }}>
                        {formatearPrecioCLP(boletaSeleccionada.total)}
                      </th>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function VendedorPage() {
  return (
    <ProtectedRoute allowedRoles={['VENDEDOR', 'ADMINISTRADOR']}>
      <VendedorContent />
    </ProtectedRoute>
  );
}
