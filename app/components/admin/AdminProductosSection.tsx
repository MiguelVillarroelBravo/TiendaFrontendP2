'use client';

import React, { useMemo, useState } from 'react';
import { productosApi } from '../../services/api';
import { CategoriaDto, ProductoDto, ProductoPayload } from '../../types/api';
import { formatearMensajeApiError, formatearPrecioCLP } from '../../utils/mappers';

interface AdminProductosSectionProps {
  productos: ProductoDto[];
  categorias: CategoriaDto[];
  onProductoCreated: (producto: ProductoDto) => void;
  onProductoUpdated: (producto: ProductoDto) => void;
  onProductoDeleted: (id: number) => void;
  onReloadProductos: () => Promise<void>;
}

interface ProductoFormState {
  nombre: string;
  marca: string;
  categoriaId: string;
  precio: string;
  stock: string;
  descripcion: string;
  imagenUrl: string;
  activo: boolean;
}

const FORM_INICIAL: ProductoFormState = {
  nombre: '',
  marca: '',
  categoriaId: '',
  precio: '',
  stock: '0',
  descripcion: '',
  imagenUrl: '',
  activo: true,
};

export default function AdminProductosSection({
  productos,
  categorias,
  onProductoCreated,
  onProductoUpdated,
  onProductoDeleted,
  onReloadProductos,
}: AdminProductosSectionProps) {
  const [busqueda, setBusqueda] = useState('');
  const [soloStockCritico, setSoloStockCritico] = useState(false);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductoFormState>(FORM_INICIAL);

  const [guardando, setGuardando] = useState(false);
  const [confirmandoEliminarId, setConfirmandoEliminarId] = useState<number | null>(null);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  const cantidadStockCritico = useMemo(() => {
    return productos.filter((p) => p.activo && p.stock <= 5).length;
  }, [productos]);

  const productosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return productos.filter((p) => {
      if (soloStockCritico && !(p.activo && p.stock <= 5)) {
        return false;
      }
      if (!termino) return true;
      return (
        p.nombre.toLowerCase().includes(termino) ||
        (p.marca ?? '').toLowerCase().includes(termino) ||
        (p.categoriaNombre ?? '').toLowerCase().includes(termino)
      );
    });
  }, [productos, busqueda, soloStockCritico]);

  const abrirNuevoProducto = () => {
    setEditandoId(null);
    setForm({
      ...FORM_INICIAL,
      categoriaId: categorias.length > 0 ? String(categorias[0].id) : '',
    });
    setMensajeError(null);
    setMensajeExito(null);
    setMostrarFormulario(true);
  };

  const abrirEditarProducto = (producto: ProductoDto) => {
    setEditandoId(producto.id);
    setForm({
      nombre: producto.nombre,
      marca: producto.marca ?? '',
      categoriaId: String(producto.categoriaId),
      precio: String(producto.precio),
      stock: String(producto.stock),
      descripcion: producto.descripcion ?? '',
      imagenUrl: producto.imagenUrl ?? '',
      activo: producto.activo,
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
    const marca = form.marca.trim();
    const categoriaId = Number(form.categoriaId);
    const precio = Number(form.precio);
    const stock = Number(form.stock);

    if (!nombre || !marca) {
      setMensajeError('El nombre y la marca del producto son obligatorios.');
      return;
    }
    if (!Number.isInteger(categoriaId) || categoriaId <= 0) {
      setMensajeError('Debes seleccionar una categoría válida.');
      return;
    }
    if (!Number.isFinite(precio) || precio <= 0) {
      setMensajeError('El precio debe ser un número mayor a 0.');
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setMensajeError('El stock debe ser un número entero mayor o igual a 0.');
      return;
    }

    const payload: ProductoPayload = {
      nombre,
      marca,
      categoriaId,
      precio,
      stock,
      descripcion: form.descripcion.trim() || undefined,
      imagenUrl: form.imagenUrl.trim() || undefined,
      activo: form.activo,
    };

    setGuardando(true);
    try {
      if (editandoId !== null) {
        const actualizado = await productosApi.actualizar(editandoId, payload);
        onProductoUpdated(actualizado);
        setMensajeExito(`Producto "${actualizado.nombre}" actualizado correctamente.`);
      } else {
        const creado = await productosApi.crear(payload);
        onProductoCreated(creado);
        setMensajeExito(`Producto "${creado.nombre}" creado correctamente.`);
      }
      cancelarFormulario();
    } catch (err) {
      setMensajeError(
        formatearMensajeApiError(err, 'No se pudo guardar el producto.')
      );
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (producto: ProductoDto) => {
    setEliminandoId(producto.id);
    setMensajeError(null);
    setMensajeExito(null);
    try {
      await productosApi.eliminar(producto.id);
      setConfirmandoEliminarId(null);
      try {
        await onReloadProductos();
      } catch {
        onProductoDeleted(producto.id);
      }
      setMensajeExito(
        `Producto "${producto.nombre}" eliminado o desactivado correctamente.`
      );
    } catch (err) {
      setMensajeError(
        formatearMensajeApiError(err, 'No se pudo eliminar o desactivar el producto.')
      );
    } finally {
      setEliminandoId(null);
    }
  };

  return (
    <section
      className="p-4 rounded-4 bg-white shadow-glam"
      data-testid="admin-seccion-productos"
    >
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <div>
          <h3 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
            Gestión de Productos
          </h3>
          <p className="text-muted small mb-0">
            Crea, edita, desactiva o elimina productos del catálogo.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-glam px-4"
          data-testid="admin-nuevo-producto-btn"
          onClick={abrirNuevoProducto}
        >
          Nuevo producto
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
          data-testid="admin-producto-form"
        >
          <h5 className="fw-bold mb-3" style={{ color: '#c2185b' }}>
            {editandoId !== null ? `Editar producto #${editandoId}` : 'Nuevo producto'}
          </h5>

          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label htmlFor="prod-nombre" className="form-label fw-semibold small">
                Nombre *
              </label>
              <input
                id="prod-nombre"
                type="text"
                className="form-control"
                required
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-6">
              <label htmlFor="prod-marca" className="form-label fw-semibold small">
                Marca *
              </label>
              <input
                id="prod-marca"
                type="text"
                className="form-control"
                required
                value={form.marca}
                onChange={(e) => setForm({ ...form, marca: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="prod-categoria" className="form-label fw-semibold small">
                Categoría *
              </label>
              <select
                id="prod-categoria"
                className="form-select"
                required
                value={form.categoriaId}
                onChange={(e) => setForm({ ...form, categoriaId: e.target.value })}
              >
                <option value="">Seleccionar categoría...</option>
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nombre} {!cat.activa ? '(Inactiva)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-4">
              <label htmlFor="prod-precio" className="form-label fw-semibold small">
                Precio (CLP) *
              </label>
              <input
                id="prod-precio"
                type="number"
                min={1}
                step={1}
                className="form-control"
                required
                value={form.precio}
                onChange={(e) => setForm({ ...form, precio: e.target.value })}
              />
            </div>

            <div className="col-6 col-md-4">
              <label htmlFor="prod-stock" className="form-label fw-semibold small">
                Stock *
              </label>
              <input
                id="prod-stock"
                type="number"
                min={0}
                step={1}
                className="form-control"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-8">
              <label htmlFor="prod-imagen" className="form-label fw-semibold small">
                URL de imagen (opcional)
              </label>
              <input
                id="prod-imagen"
                type="text"
                className="form-control"
                placeholder="https://..."
                value={form.imagenUrl}
                onChange={(e) => setForm({ ...form, imagenUrl: e.target.value })}
              />
            </div>

            <div className="col-12 col-md-4 d-flex align-items-end">
              <div className="form-check mb-2">
                <input
                  id="prod-activo"
                  type="checkbox"
                  className="form-check-input"
                  checked={form.activo}
                  onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                />
                <label htmlFor="prod-activo" className="form-check-label fw-semibold small">
                  Producto activo
                </label>
              </div>
            </div>

            <div className="col-12">
              <label htmlFor="prod-descripcion" className="form-label fw-semibold small">
                Descripción (opcional)
              </label>
              <textarea
                id="prod-descripcion"
                rows={2}
                className="form-control"
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              />
            </div>
          </div>

          <div className="d-flex gap-2 mt-3">
            <button type="submit" className="btn btn-glam px-4" disabled={guardando}>
              {guardando
                ? 'Guardando...'
                : editandoId !== null
                  ? 'Guardar cambios'
                  : 'Crear producto'}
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

      <div className="d-flex flex-column flex-md-row gap-2 mb-3">
        <input
          type="search"
          className="form-control"
          placeholder="Buscar producto por nombre, marca o categoría..."
          aria-label="Buscar producto"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <button
          type="button"
          className={`btn text-nowrap ${
            soloStockCritico ? 'btn-warning fw-semibold' : 'btn-outline-warning text-dark'
          }`}
          aria-pressed={soloStockCritico}
          data-testid="admin-filtro-stock-critico"
          onClick={() => setSoloStockCritico((prev) => !prev)}
        >
          Stock crítico (≤ 5) ({cantidadStockCritico})
        </button>
      </div>

      {productosFiltrados.length === 0 ? (
        <div className="text-center py-4 text-muted">
          {soloStockCritico
            ? 'No hay productos activos con stock crítico (≤ 5).'
            : 'No hay productos registrados.'}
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
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productosFiltrados.map((producto) => {
                const confirmando = confirmandoEliminarId === producto.id;
                return (
                  <tr key={producto.id}>
                    <td className="text-muted">#{producto.id}</td>
                    <td className="fw-semibold">{producto.nombre}</td>
                    <td>{producto.marca || '—'}</td>
                    <td>{producto.categoriaNombre}</td>
                    <td className="text-end fw-semibold">
                      {formatearPrecioCLP(producto.precio)}
                    </td>
                    <td className="text-center">
                      <span
                        className={`badge ${
                          producto.stock === 0
                            ? 'bg-danger'
                            : producto.stock <= 5
                              ? 'bg-warning text-dark'
                              : 'bg-light text-dark border'
                        }`}
                      >
                        {producto.stock}
                      </span>
                    </td>
                    <td className="text-center">
                      <span
                        className={`badge ${
                          !producto.activo
                            ? 'bg-secondary'
                            : producto.stock <= 0
                              ? 'bg-danger'
                              : 'bg-success'
                        }`}
                      >
                        {!producto.activo
                          ? 'Inactivo'
                          : producto.stock <= 0
                            ? 'Agotado'
                            : 'Activo'}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end flex-wrap gap-1">
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          onClick={() => abrirEditarProducto(producto)}
                        >
                          Editar
                        </button>
                        {!confirmando ? (
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => setConfirmandoEliminarId(producto.id)}
                          >
                            Eliminar / Desactivar
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={eliminandoId === producto.id}
                              onClick={() => void handleEliminar(producto)}
                            >
                              {eliminandoId === producto.id ? 'Procesando...' : 'Confirmar'}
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
