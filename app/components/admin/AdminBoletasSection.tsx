'use client';

import React, { useEffect, useState } from 'react';
import { boletasApi } from '../../services/api';
import { BoletaDto, EstadoBoleta } from '../../types/api';
import {
  claseBadgeEstado,
  ESTADOS_BOLETA,
  formatearDireccionBoleta,
  formatearFechaCL,
  formatearMensajeApiError,
  formatearPrecioCLP,
} from '../../utils/mappers';

interface AdminBoletasSectionProps {
  boletas: BoletaDto[];
  onBoletaUpdated: (boleta: BoletaDto) => void;
  onBoletaDeleted: (id: number) => void;
}

export default function AdminBoletasSection({
  boletas,
  onBoletaUpdated,
  onBoletaDeleted,
}: AdminBoletasSectionProps) {
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoBoleta | ''>('');
  const [listaVisible, setListaVisible] = useState<BoletaDto[]>(boletas);
  const [cargandoFiltro, setCargandoFiltro] = useState(false);

  const [estadosEditados, setEstadosEditados] = useState<Record<number, EstadoBoleta>>({});
  const [guardandoId, setGuardandoId] = useState<number | null>(null);
  const [confirmandoEliminarId, setConfirmandoEliminarId] = useState<number | null>(null);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [boletaDetalle, setBoletaDetalle] = useState<BoletaDto | null>(null);

  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  useEffect(() => {
    if (!estadoFiltro) {
      setListaVisible(boletas);
    } else {
      setListaVisible(boletas.filter((b) => b.estado === estadoFiltro));
    }
    setEstadosEditados((prev) => {
      const next: Record<number, EstadoBoleta> = { ...prev };
      for (const b of boletas) {
        if (!next[b.id]) {
          next[b.id] = b.estado;
        }
      }
      return next;
    });
  }, [boletas, estadoFiltro]);

  const handleFiltroChange = async (nuevoEstado: EstadoBoleta | '') => {
    setEstadoFiltro(nuevoEstado);
    setMensajeError(null);
    setCargandoFiltro(true);
    try {
      const resultado = await boletasApi.listarTodas(nuevoEstado || undefined);
      setListaVisible(resultado);
    } catch (err) {
      setMensajeError(
        formatearMensajeApiError(err, 'No se pudieron filtrar las órdenes.')
      );
    } finally {
      setCargandoFiltro(false);
    }
  };

  const handleGuardarEstado = async (boleta: BoletaDto) => {
    const nuevoEstado = estadosEditados[boleta.id] ?? boleta.estado;
    setGuardandoId(boleta.id);
    setMensajeExito(null);
    setMensajeError(null);
    try {
      const actualizada = await boletasApi.actualizarEstado(boleta.id, nuevoEstado);
      onBoletaUpdated(actualizada);
      setListaVisible((prev) => {
        const updated = prev.map((b) => (b.id === actualizada.id ? actualizada : b));
        return estadoFiltro
          ? updated.filter((b) => b.estado === estadoFiltro)
          : updated;
      });
      setEstadosEditados((prev) => ({ ...prev, [actualizada.id]: actualizada.estado }));
      if (boletaDetalle?.id === actualizada.id) {
        setBoletaDetalle(actualizada);
      }
      setMensajeExito(
        `Orden ${actualizada.numeroBoleta} actualizada a estado ${actualizada.estado}.`
      );
    } catch (err) {
      setMensajeError(
        formatearMensajeApiError(err, 'No se pudo actualizar el estado de la orden.')
      );
    } finally {
      setGuardandoId(null);
    }
  };

  const handleEliminar = async (boleta: BoletaDto) => {
    setEliminandoId(boleta.id);
    setMensajeExito(null);
    setMensajeError(null);
    try {
      await boletasApi.eliminar(boleta.id);
      onBoletaDeleted(boleta.id);
      setListaVisible((prev) => prev.filter((b) => b.id !== boleta.id));
      if (boletaDetalle?.id === boleta.id) {
        setBoletaDetalle(null);
      }
      setConfirmandoEliminarId(null);
      setMensajeExito(`Orden ${boleta.numeroBoleta} eliminada correctamente.`);
    } catch (err) {
      setMensajeError(
        formatearMensajeApiError(err, 'No se pudo eliminar la orden.')
      );
    } finally {
      setEliminandoId(null);
    }
  };

  return (
    <section
      className="p-4 rounded-4 bg-white shadow-glam"
      data-testid="admin-seccion-boletas"
    >
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <div>
          <h3 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
            Gestión de Órdenes (Boletas)
          </h3>
          <p className="text-muted small mb-0">
            Al cambiar una orden a <strong>CANCELADA</strong> o eliminar una orden no cancelada, el
            sistema repone automáticamente el stock de los productos.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <label htmlFor="admin-boletas-filtro" className="small fw-semibold mb-0">
            Estado:
          </label>
          <select
            id="admin-boletas-filtro"
            className="form-select form-select-sm"
            data-testid="admin-boletas-filtro"
            value={estadoFiltro}
            onChange={(e) => void handleFiltroChange(e.target.value as EstadoBoleta | '')}
          >
            <option value="">Todas</option>
            {ESTADOS_BOLETA.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </select>
        </div>
      </div>

      {mensajeExito && (
        <div className="alert alert-success py-2" role="status">
          {mensajeExito}
        </div>
      )}
      {mensajeError && (
        <div className="alert alert-danger py-2" role="alert">
          {mensajeError}
        </div>
      )}

      {cargandoFiltro ? (
        <div className="text-center py-4 text-muted">Filtrando órdenes...</div>
      ) : listaVisible.length === 0 ? (
        <div className="text-center py-4 text-muted">
          No se encontraron órdenes para el filtro seleccionado.
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr className="text-muted small">
                <th>N° Boleta</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th className="text-center">Estado actual</th>
                <th className="text-end">Total</th>
                <th>Cambiar estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {listaVisible.map((boleta) => {
                const esCancelada = boleta.estado === 'CANCELADA';
                const valorEstado = estadosEditados[boleta.id] ?? boleta.estado;
                const confirmando = confirmandoEliminarId === boleta.id;

                return (
                  <tr key={boleta.id} data-testid={`admin-boleta-row-${boleta.id}`}>
                    <td className="fw-semibold">{boleta.numeroBoleta}</td>
                    <td className="small text-muted">
                      {formatearFechaCL(boleta.fechaEmision)}
                    </td>
                    <td>
                      <div className="fw-semibold">
                        {boleta.nombreCliente} {boleta.apellidosCliente}
                      </div>
                      <small className="text-muted">{boleta.correoCliente}</small>
                    </td>
                    <td className="text-center">
                      <span className={`badge ${claseBadgeEstado(boleta.estado)}`}>
                        {boleta.estado}
                      </span>
                    </td>
                    <td className="text-end fw-semibold">
                      {formatearPrecioCLP(boleta.total)}
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <select
                          aria-label={`Estado de boleta ${boleta.numeroBoleta}`}
                          data-testid={`admin-boleta-estado-select-${boleta.id}`}
                          className="form-select form-select-sm"
                          style={{ minWidth: '130px' }}
                          disabled={esCancelada || guardandoId === boleta.id}
                          value={valorEstado}
                          onChange={(e) =>
                            setEstadosEditados((prev) => ({
                              ...prev,
                              [boleta.id]: e.target.value as EstadoBoleta,
                            }))
                          }
                        >
                          {ESTADOS_BOLETA.map((estado) => (
                            <option key={estado} value={estado}>
                              {estado}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn-glam btn-sm text-nowrap"
                          data-testid={`admin-boleta-guardar-estado-${boleta.id}`}
                          disabled={esCancelada || guardandoId === boleta.id}
                          onClick={() => void handleGuardarEstado(boleta)}
                        >
                          {guardandoId === boleta.id ? 'Guardando...' : 'Guardar'}
                        </button>
                      </div>
                    </td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end flex-wrap gap-1">
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm"
                          data-testid={`admin-boleta-detalle-btn-${boleta.id}`}
                          onClick={() => setBoletaDetalle(boleta)}
                        >
                          Ver detalle
                        </button>

                        {!confirmando ? (
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            data-testid={`admin-boleta-eliminar-btn-${boleta.id}`}
                            onClick={() => setConfirmandoEliminarId(boleta.id)}
                          >
                            Eliminar
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              data-testid={`admin-boleta-confirmar-eliminar-${boleta.id}`}
                              disabled={eliminandoId === boleta.id}
                              onClick={() => void handleEliminar(boleta)}
                            >
                              {eliminandoId === boleta.id ? 'Eliminando...' : 'Confirmar'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-secondary btn-sm"
                              onClick={() => setConfirmandoEliminarId(null)}
                            >
                              Cancelar
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {boletaDetalle && (
        <div
          className="mt-4 p-4 rounded-4 border bg-light"
          data-testid="admin-boleta-detail-panel"
        >
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
            <div>
              <h5 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
                Detalle Boleta {boletaDetalle.numeroBoleta}
              </h5>
              <small className="text-muted">
                Emitida el {formatearFechaCL(boletaDetalle.fechaEmision)}
              </small>
            </div>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setBoletaDetalle(null)}
            >
              Cerrar detalle
            </button>
          </div>

          <div className="row g-2 small mb-3">
            <div className="col-12 col-md-6">
              <strong>Cliente:</strong> {boletaDetalle.nombreCliente}{' '}
              {boletaDetalle.apellidosCliente} ({boletaDetalle.correoCliente})
            </div>
            <div className="col-12 col-md-6">
              <strong>Despacho:</strong> {formatearDireccionBoleta(boletaDetalle)}
            </div>
            {boletaDetalle.indicaciones && (
              <div className="col-12">
                <strong>Indicaciones:</strong> {boletaDetalle.indicaciones}
              </div>
            )}
          </div>

          <div className="table-responsive">
            <table className="table table-sm bg-white align-middle mb-0">
              <thead>
                <tr className="text-muted small">
                  <th>Producto</th>
                  <th className="text-center">Cantidad</th>
                  <th className="text-end">Precio unitario</th>
                  <th className="text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {boletaDetalle.detalles.map((detalle) => (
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
      )}
    </section>
  );
}
