'use client';

import React, { useState } from 'react';
import { categoriasApi } from '../../services/api';
import { CategoriaDto, CategoriaPayload } from '../../types/api';
import { formatearMensajeApiError } from '../../utils/mappers';

interface AdminCategoriasSectionProps {
  categorias: CategoriaDto[];
  onCategoriaCreated: (categoria: CategoriaDto) => void;
  onCategoriaUpdated: (categoria: CategoriaDto) => void;
  onCategoriaDeleted: (id: number) => void;
}

export default function AdminCategoriasSection({
  categorias,
  onCategoriaCreated,
  onCategoriaUpdated,
  onCategoriaDeleted,
}: AdminCategoriasSectionProps) {
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [activa, setActiva] = useState(true);

  const [guardando, setGuardando] = useState(false);
  const [confirmandoEliminarId, setConfirmandoEliminarId] = useState<number | null>(null);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre('');
    setDescripcion('');
    setActiva(true);
  };

  const iniciarEdicion = (cat: CategoriaDto) => {
    setEditandoId(cat.id);
    setNombre(cat.nombre);
    setDescripcion(cat.descripcion ?? '');
    setActiva(cat.activa);
    setMensajeError(null);
    setMensajeExito(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensajeError(null);
    setMensajeExito(null);

    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) {
      setMensajeError('El nombre de la categoría es obligatorio.');
      return;
    }

    const payload: CategoriaPayload = {
      nombre: nombreLimpio,
      descripcion: descripcion.trim() || undefined,
      activa,
    };

    setGuardando(true);
    try {
      if (editandoId !== null) {
        const actualizada = await categoriasApi.actualizar(editandoId, payload);
        onCategoriaUpdated(actualizada);
        setMensajeExito(`Categoría "${actualizada.nombre}" actualizada correctamente.`);
      } else {
        const creada = await categoriasApi.crear(payload);
        onCategoriaCreated(creada);
        setMensajeExito(`Categoría "${creada.nombre}" creada correctamente.`);
      }
      limpiarFormulario();
    } catch (err) {
      setMensajeError(
        formatearMensajeApiError(err, 'No se pudo guardar la categoría.')
      );
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (cat: CategoriaDto) => {
    setEliminandoId(cat.id);
    setMensajeError(null);
    setMensajeExito(null);
    try {
      await categoriasApi.eliminar(cat.id);
      onCategoriaDeleted(cat.id);
      setConfirmandoEliminarId(null);
      if (editandoId === cat.id) {
        limpiarFormulario();
      }
      setMensajeExito(`Categoría "${cat.nombre}" eliminada correctamente.`);
    } catch (err) {
      setMensajeError(
        formatearMensajeApiError(
          err,
          'No se pudo eliminar la categoría. Verifica que no tenga productos asociados.'
        )
      );
    } finally {
      setEliminandoId(null);
    }
  };

  return (
    <section
      className="p-4 rounded-4 bg-white shadow-glam"
      data-testid="admin-seccion-categorias"
    >
      <div className="mb-3">
        <h3 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
          Gestión de Categorías
        </h3>
        <p className="text-muted small mb-0">
          Administra las categorías disponibles para el catálogo de productos.
        </p>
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

      <form
        onSubmit={handleSubmit}
        className="p-4 rounded-4 border bg-light mb-4"
        data-testid="admin-categoria-form"
      >
        <h5 className="fw-bold mb-3" style={{ color: '#c2185b' }}>
          {editandoId !== null ? `Editar categoría #${editandoId}` : 'Nueva categoría'}
        </h5>

        <div className="row g-3">
          <div className="col-12 col-md-4">
            <label htmlFor="cat-nombre" className="form-label fw-semibold small">
              Nombre *
            </label>
            <input
              id="cat-nombre"
              type="text"
              className="form-control"
              data-testid="admin-categoria-nombre"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </div>

          <div className="col-12 col-md-6">
            <label htmlFor="cat-descripcion" className="form-label fw-semibold small">
              Descripción (opcional)
            </label>
            <input
              id="cat-descripcion"
              type="text"
              className="form-control"
              data-testid="admin-categoria-descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </div>

          <div className="col-12 col-md-2 d-flex align-items-end">
            <div className="form-check mb-2">
              <input
                id="cat-activa"
                type="checkbox"
                className="form-check-input"
                data-testid="admin-categoria-activa"
                checked={activa}
                onChange={(e) => setActiva(e.target.checked)}
              />
              <label htmlFor="cat-activa" className="form-check-label fw-semibold small">
                Activa
              </label>
            </div>
          </div>
        </div>

        <div className="d-flex gap-2 mt-3">
          <button
            type="submit"
            className="btn btn-glam px-4"
            data-testid="admin-categoria-submit"
            disabled={guardando}
          >
            {guardando
              ? 'Guardando...'
              : editandoId !== null
                ? 'Guardar cambios'
                : 'Crear categoría'}
          </button>
          {editandoId !== null && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={limpiarFormulario}
            >
              Cancelar edición
            </button>
          )}
        </div>
      </form>

      {categorias.length === 0 ? (
        <div className="text-center py-4 text-muted">No hay categorías registradas.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr className="text-muted small">
                <th>ID</th>
                <th>Nombre</th>
                <th>Descripción</th>
                <th className="text-center">Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {categorias.map((cat) => {
                const confirmando = confirmandoEliminarId === cat.id;
                return (
                  <tr key={cat.id}>
                    <td className="text-muted">#{cat.id}</td>
                    <td className="fw-semibold">{cat.nombre}</td>
                    <td className="small text-muted">{cat.descripcion || '—'}</td>
                    <td className="text-center">
                      <span className={`badge ${cat.activa ? 'bg-success' : 'bg-secondary'}`}>
                        {cat.activa ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end flex-wrap gap-1">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => iniciarEdicion(cat)}
                        >
                          Editar
                        </button>
                        {!confirmando ? (
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => setConfirmandoEliminarId(cat.id)}
                          >
                            Eliminar
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={eliminandoId === cat.id}
                              onClick={() => void handleEliminar(cat)}
                            >
                              {eliminandoId === cat.id ? 'Eliminando...' : 'Confirmar'}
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
    </section>
  );
}
