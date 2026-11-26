'use client';

import React, { useState } from 'react';
import { usuariosApi } from '../../services/api';
import {
  Rol,
  UsuarioCreatePayload,
  UsuarioDto,
  UsuarioUpdatePayload,
} from '../../types/api';
import { formatearFechaCL, formatearMensajeApiError } from '../../utils/mappers';

interface AdminUsuariosSectionProps {
  usuarios: UsuarioDto[];
  currentUserId: number | null;
  onUsuarioCreated: (usuario: UsuarioDto) => void;
  onUsuarioUpdated: (usuario: UsuarioDto) => void;
  onUsuarioDeleted: (id: number) => void;
  onReloadUsuarios: () => Promise<void>;
}

interface UsuarioFormState {
  nombre: string;
  apellido: string;
  correo: string;
  run: string;
  direccion: string;
  rol: Rol;
  activo: boolean;
  contrasena: string;
}

const ROLES: readonly Rol[] = ['CLIENTE', 'VENDEDOR', 'ADMINISTRADOR'];

const FORM_INICIAL: UsuarioFormState = {
  nombre: '',
  apellido: '',
  correo: '',
  run: '',
  direccion: '',
  rol: 'CLIENTE',
  activo: true,
  contrasena: '',
};

function claseBadgeRol(rol: Rol): string {
  switch (rol) {
    case 'ADMINISTRADOR':
      return 'bg-danger';
    case 'VENDEDOR':
      return 'bg-info text-dark';
    case 'CLIENTE':
    default:
      return 'bg-secondary';
  }
}

export default function AdminUsuariosSection({
  usuarios,
  currentUserId,
  onUsuarioCreated,
  onUsuarioUpdated,
  onUsuarioDeleted,
  onReloadUsuarios,
}: AdminUsuariosSectionProps) {
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [form, setForm] = useState<UsuarioFormState>(FORM_INICIAL);

  const [guardando, setGuardando] = useState(false);
  const [confirmandoEliminarId, setConfirmandoEliminarId] = useState<number | null>(null);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  const abrirNuevoUsuario = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setMensajeError(null);
    setMensajeExito(null);
    setMostrarFormulario(true);
  };

  const abrirEditarUsuario = (usuario: UsuarioDto) => {
    setEditandoId(usuario.id);
    setForm({
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      correo: usuario.correo,
      run: usuario.run ?? '',
      direccion: usuario.direccion ?? '',
      rol: usuario.rol,
      activo: usuario.activo,
      contrasena: '',
    });
    setMensajeError(null);
    setMensajeExito(null);
    setMostrarFormulario(true);
  };

  const cancelarFormulario = () => {
    setMostrarFormulario(false);
    setEditandoId(null);
    setForm(FORM_INICIAL);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensajeError(null);
    setMensajeExito(null);

    const nombre = form.nombre.trim();
    const apellido = form.apellido.trim();
    const correo = form.correo.trim();
    const contrasena = form.contrasena;

    if (!nombre || !apellido || !correo) {
      setMensajeError('Nombre, apellido y correo son obligatorios.');
      return;
    }

    if (editandoId === null && contrasena.trim().length < 6) {
      setMensajeError('La contraseña es obligatoria (mínimo 6 caracteres) al crear un usuario.');
      return;
    }

    setGuardando(true);
    try {
      if (editandoId !== null) {
        const payload: UsuarioUpdatePayload = {
          nombre,
          apellido,
          correo,
          run: form.run.trim() || undefined,
          direccion: form.direccion.trim() || undefined,
          rol: form.rol,
          activo: form.activo,
          ...(contrasena.trim() ? { contrasena } : {}),
        };
        const actualizado = await usuariosApi.actualizar(editandoId, payload);
        onUsuarioUpdated(actualizado);
        setMensajeExito(`Usuario "${actualizado.correo}" actualizado correctamente.`);
      } else {
        const payload: UsuarioCreatePayload = {
          nombre,
          apellido,
          correo,
          contrasena,
          run: form.run.trim() || undefined,
          direccion: form.direccion.trim() || undefined,
          rol: form.rol,
          activo: form.activo,
        };
        const creado = await usuariosApi.crear(payload);
        onUsuarioCreated(creado);
        setMensajeExito(`Usuario "${creado.correo}" creado correctamente.`);
      }
      cancelarFormulario();
    } catch (err) {
      setMensajeError(
        formatearMensajeApiError(err, 'No se pudo guardar el usuario.')
      );
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (usuario: UsuarioDto) => {
    setEliminandoId(usuario.id);
    setMensajeError(null);
    setMensajeExito(null);
    try {
      await usuariosApi.eliminar(usuario.id);
      setConfirmandoEliminarId(null);
      try {
        await onReloadUsuarios();
      } catch {
        onUsuarioDeleted(usuario.id);
      }
      setMensajeExito(
        `Usuario "${usuario.correo}" eliminado o desactivado correctamente.`
      );
    } catch (err) {
      setMensajeError(
        formatearMensajeApiError(err, 'No se pudo eliminar o desactivar el usuario.')
      );
    } finally {
      setEliminandoId(null);
    }
  };

  return (
    <section
      className="p-4 rounded-4 bg-white shadow-glam"
      data-testid="admin-seccion-usuarios"
    >
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <div>
          <h3 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
            Gestión de Usuarios
          </h3>
          <p className="text-muted small mb-0">
            Administra cuentas, roles y estado de acceso de clientes, vendedores y administradores.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-glam px-4"
          data-testid="admin-nuevo-usuario-btn"
          onClick={abrirNuevoUsuario}
        >
          Nuevo usuario
        </button>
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

      {mostrarFormulario && (
        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-4 border bg-light mb-4"
          data-testid="admin-usuario-form"
        >
          <h5 className="fw-bold mb-3" style={{ color: '#c2185b' }}>
            {editandoId !== null ? `Editar usuario #${editandoId}` : 'Nuevo usuario'}
          </h5>

          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label htmlFor="usr-nombre" className="form-label fw-semibold small">
                Nombre *
              </label>
              <input
                id="usr-nombre"
                type="text"
                className="form-control"
                required
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="usr-apellido" className="form-label fw-semibold small">
                Apellido *
              </label>
              <input
                id="usr-apellido"
                type="text"
                className="form-control"
                required
                value={form.apellido}
                onChange={(e) => setForm({ ...form, apellido: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="usr-run" className="form-label fw-semibold small">
                RUN (opcional)
              </label>
              <input
                id="usr-run"
                type="text"
                className="form-control"
                placeholder="12.345.678-9"
                value={form.run}
                onChange={(e) => setForm({ ...form, run: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-5">
              <label htmlFor="usr-correo" className="form-label fw-semibold small">
                Correo electrónico *
              </label>
              <input
                id="usr-correo"
                type="email"
                className="form-control"
                required
                value={form.correo}
                onChange={(e) => setForm({ ...form, correo: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="usr-contrasena" className="form-label fw-semibold small">
                Contraseña {editandoId !== null ? '(opcional al editar)' : '*'}
              </label>
              <input
                id="usr-contrasena"
                type="password"
                className="form-control"
                required={editandoId === null}
                placeholder={
                  editandoId !== null ? 'Dejar vacío para mantener' : 'Mínimo 6 caracteres'
                }
                value={form.contrasena}
                onChange={(e) => setForm({ ...form, contrasena: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-3">
              <label htmlFor="usr-rol" className="form-label fw-semibold small">
                Rol *
              </label>
              <select
                id="usr-rol"
                className="form-select"
                value={form.rol}
                onChange={(e) => setForm({ ...form, rol: e.target.value as Rol })}
              >
                {ROLES.map((rol) => (
                  <option key={rol} value={rol}>
                    {rol}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-9">
              <label htmlFor="usr-direccion" className="form-label fw-semibold small">
                Dirección (opcional)
              </label>
              <input
                id="usr-direccion"
                type="text"
                className="form-control"
                value={form.direccion}
                onChange={(e) => setForm({ ...form, direccion: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-3 d-flex align-items-end">
              <div className="form-check mb-2">
                <input
                  id="usr-activo"
                  type="checkbox"
                  className="form-check-input"
                  checked={form.activo}
                  onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                />
                <label htmlFor="usr-activo" className="form-check-label fw-semibold small">
                  Usuario activo
                </label>
              </div>
            </div>
          </div>

          <div className="d-flex gap-2 mt-3">
            <button type="submit" className="btn btn-glam px-4" disabled={guardando}>
              {guardando
                ? 'Guardando...'
                : editandoId !== null
                  ? 'Guardar cambios'
                  : 'Crear usuario'}
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={cancelarFormulario}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {usuarios.length === 0 ? (
        <div className="text-center py-4 text-muted">No hay usuarios registrados.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr className="text-muted small">
                <th>RUN</th>
                <th>Nombre completo</th>
                <th>Correo</th>
                <th className="text-center">Rol</th>
                <th className="text-center">Estado</th>
                <th>Fecha creación</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => {
                const esActual = currentUserId === usuario.id;
                const confirmando = confirmandoEliminarId === usuario.id;
                return (
                  <tr key={usuario.id}>
                    <td className="small text-muted">{usuario.run || '—'}</td>
                    <td className="fw-semibold">
                      {usuario.nombre} {usuario.apellido}{' '}
                      {esActual && <span className="badge badge-gold ms-1">Tú</span>}
                    </td>
                    <td className="small">{usuario.correo}</td>
                    <td className="text-center">
                      <span className={`badge ${claseBadgeRol(usuario.rol)}`}>
                        {usuario.rol}
                      </span>
                    </td>
                    <td className="text-center">
                      <span className={`badge ${usuario.activo ? 'bg-success' : 'bg-secondary'}`}>
                        {usuario.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="small text-muted">
                      {formatearFechaCL(usuario.fechaCreacion)}
                    </td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end flex-wrap gap-1">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => abrirEditarUsuario(usuario)}
                        >
                          Editar
                        </button>
                        {!confirmando ? (
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => setConfirmandoEliminarId(usuario.id)}
                          >
                            Eliminar / Desactivar
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={eliminandoId === usuario.id}
                              onClick={() => void handleEliminar(usuario)}
                            >
                              {eliminandoId === usuario.id ? 'Procesando...' : 'Confirmar'}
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
