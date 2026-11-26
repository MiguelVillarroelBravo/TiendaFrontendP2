'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminBoletasSection from '../components/admin/AdminBoletasSection';
import AdminCategoriasSection from '../components/admin/AdminCategoriasSection';
import AdminProductosSection from '../components/admin/AdminProductosSection';
import AdminUsuariosSection from '../components/admin/AdminUsuariosSection';
import { useAuth } from '../context/AuthContext';
import {
  boletasApi,
  categoriasApi,
  productosApi,
  usuariosApi,
} from '../services/api';
import {
  BoletaDto,
  CategoriaDto,
  ProductoDto,
  UsuarioDto,
} from '../types/api';
import { formatearMensajeApiError, formatearPrecioCLP } from '../utils/mappers';

type TabAdmin = 'dashboard' | 'ordenes' | 'productos' | 'categorias' | 'usuarios';

const TABS_ADMIN: { id: TabAdmin; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'ordenes', label: 'Órdenes' },
  { id: 'productos', label: 'Productos' },
  { id: 'categorias', label: 'Categorías' },
  { id: 'usuarios', label: 'Usuarios' },
];

function AdminContent() {
  const { user } = useAuth();
  const [tabActiva, setTabActiva] = useState<TabAdmin>('dashboard');

  const [boletas, setBoletas] = useState<BoletaDto[]>([]);
  const [productos, setProductos] = useState<ProductoDto[]>([]);
  const [categorias, setCategorias] = useState<CategoriaDto[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioDto[]>([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarTodo = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [listaBoletas, listaProductos, listaCategorias, listaUsuarios] =
        await Promise.all([
          boletasApi.listarTodas(),
          productosApi.listar(),
          categoriasApi.listar(),
          usuariosApi.listar(),
        ]);
      setBoletas(listaBoletas);
      setProductos(listaProductos);
      setCategorias(listaCategorias);
      setUsuarios(listaUsuarios);
    } catch (err) {
      setError(
        formatearMensajeApiError(
          err,
          'No se pudieron cargar los datos administrativos.'
        )
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarTodo();
  }, [cargarTodo]);

  const reloadProductos = useCallback(async () => {
    const lista = await productosApi.listar();
    setProductos(lista);
  }, []);

  const reloadUsuarios = useCallback(async () => {
    const lista = await usuariosApi.listar();
    setUsuarios(lista);
  }, []);

  const metricas = useMemo(() => {
    const ventasNoCanceladas = boletas
      .filter((b) => b.estado !== 'CANCELADA')
      .reduce((acc, b) => acc + b.total, 0);
    const productosStockBajo = productos.filter(
      (p) => p.activo && p.stock > 0 && p.stock <= 5
    ).length;
    const productosAgotados = productos.filter((p) => p.stock <= 0).length;
    const categoriasActivas = categorias.filter((c) => c.activa).length;
    const usuariosActivos = usuarios.filter((u) => u.activo).length;

    return {
      totalOrdenes: boletas.length,
      ventasNoCanceladas,
      totalProductos: productos.length,
      productosStockBajo,
      productosAgotados,
      totalCategorias: categorias.length,
      categoriasActivas,
      totalUsuarios: usuarios.length,
      usuariosActivos,
    };
  }, [boletas, productos, categorias, usuarios]);

  return (
    <div className="container my-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <span className="badge badge-gold mb-2">Administración</span>
          <h1 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
            Panel Administrador
          </h1>
          <p className="text-muted mb-0">
            Dashboard de métricas reales y gestión CRUD de órdenes, productos, categorías y usuarios.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary fw-semibold"
          data-testid="admin-refresh-btn"
          disabled={cargando}
          onClick={() => void cargarTodo()}
        >
          {cargando ? 'Actualizando...' : 'Actualizar datos'}
        </button>
      </div>

      {/* Navegación por pestañas */}
      <div
        className="d-flex flex-wrap gap-2 mb-4"
        role="tablist"
        aria-label="Secciones del panel administrador"
      >
        {TABS_ADMIN.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tabActiva === tab.id}
            data-testid={`admin-tab-${tab.id}`}
            className={`btn px-4 py-2 ${
              tabActiva === tab.id ? 'btn-glam' : 'btn-outline-secondary fw-semibold'
            }`}
            onClick={() => setTabActiva(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="alert alert-danger rounded-4 p-4 mb-4" role="alert">
          <h5 className="alert-heading fw-bold">Error al cargar datos</h5>
          <p className="mb-3">{error}</p>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm fw-semibold"
            onClick={() => void cargarTodo()}
          >
            Reintentar
          </button>
        </div>
      )}

      {cargando &&
      boletas.length === 0 &&
      productos.length === 0 &&
      categorias.length === 0 &&
      usuarios.length === 0 ? (
        <div className="p-5 rounded-4 bg-white shadow-glam text-center">
          <div className="spinner-border mb-3" role="status" style={{ color: '#c2185b' }}>
            <span className="visually-hidden">Cargando panel administrador...</span>
          </div>
          <p className="fw-semibold mb-1">Cargando panel administrativo...</p>
          <p className="text-muted small mb-0">
            Consultando órdenes, productos, categorías y usuarios.
          </p>
        </div>
      ) : (
        <>
          {tabActiva === 'dashboard' && (
            <div data-testid="admin-seccion-dashboard">
              <div className="row g-4 mb-4">
                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="p-4 rounded-4 bg-white shadow-glam h-100"
                    data-testid="kpi-ordenes"
                  >
                    <p className="text-muted small fw-semibold mb-1">Total Órdenes</p>
                    <h2 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
                      {metricas.totalOrdenes}
                    </h2>
                    <small className="text-success fw-semibold">
                      Ventas netas: {formatearPrecioCLP(metricas.ventasNoCanceladas)}
                    </small>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="p-4 rounded-4 bg-white shadow-glam h-100"
                    data-testid="kpi-productos"
                  >
                    <p className="text-muted small fw-semibold mb-1">Total Productos</p>
                    <h2 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
                      {metricas.totalProductos}
                    </h2>
                    <small className="text-muted">
                      Stock bajo (≤5): <strong>{metricas.productosStockBajo}</strong> · Agotados:{' '}
                      <strong>{metricas.productosAgotados}</strong>
                    </small>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="p-4 rounded-4 bg-white shadow-glam h-100"
                    data-testid="kpi-categorias"
                  >
                    <p className="text-muted small fw-semibold mb-1">Categorías Activas</p>
                    <h2 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
                      {metricas.categoriasActivas}
                    </h2>
                    <small className="text-muted">
                      de {metricas.totalCategorias} registradas
                    </small>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="p-4 rounded-4 bg-white shadow-glam h-100"
                    data-testid="kpi-usuarios"
                  >
                    <p className="text-muted small fw-semibold mb-1">Usuarios Registrados</p>
                    <h2 className="fw-bold mb-1" style={{ color: '#c2185b' }}>
                      {metricas.totalUsuarios}
                    </h2>
                    <small className="text-muted">
                      Activos: <strong>{metricas.usuariosActivos}</strong>
                    </small>
                  </div>
                </div>
              </div>

              <h4 className="fw-bold mb-3" style={{ color: '#2c2c2c' }}>
                Accesos directos de gestión
              </h4>
              <div className="row g-4">
                <div className="col-12 col-md-6 col-xl-3">
                  <div className="p-4 rounded-4 bg-white shadow-glam h-100 d-flex flex-column justify-content-between">
                    <div>
                      <h5 className="fw-bold" style={{ color: '#c2185b' }}>
                        Órdenes
                      </h5>
                      <p className="text-muted small">
                        Revisa boletas emitidas, actualiza estados de despacho o anula órdenes.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-glam btn-sm align-self-start px-3"
                      onClick={() => setTabActiva('ordenes')}
                    >
                      Gestionar órdenes
                    </button>
                  </div>
                </div>

                <div className="col-12 col-md-6 col-xl-3">
                  <div className="p-4 rounded-4 bg-white shadow-glam h-100 d-flex flex-column justify-content-between">
                    <div>
                      <h5 className="fw-bold" style={{ color: '#c2185b' }}>
                        Productos
                      </h5>
                      <p className="text-muted small">
                        Agrega nuevos productos, controla precios, stock y estado de publicación.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-glam btn-sm align-self-start px-3"
                      onClick={() => setTabActiva('productos')}
                    >
                      Gestionar productos
                    </button>
                  </div>
                </div>

                <div className="col-12 col-md-6 col-xl-3">
                  <div className="p-4 rounded-4 bg-white shadow-glam h-100 d-flex flex-column justify-content-between">
                    <div>
                      <h5 className="fw-bold" style={{ color: '#c2185b' }}>
                        Categorías
                      </h5>
                      <p className="text-muted small">
                        Organiza las líneas de maquillaje activas o inactivas del catálogo.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-glam btn-sm align-self-start px-3"
                      onClick={() => setTabActiva('categorias')}
                    >
                      Gestionar categorías
                    </button>
                  </div>
                </div>

                <div className="col-12 col-md-6 col-xl-3">
                  <div className="p-4 rounded-4 bg-white shadow-glam h-100 d-flex flex-column justify-content-between">
                    <div>
                      <h5 className="fw-bold" style={{ color: '#c2185b' }}>
                        Usuarios
                      </h5>
                      <p className="text-muted small">
                        Crea cuentas, asigna roles (Cliente, Vendedor, Admin) y gestiona accesos.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-glam btn-sm align-self-start px-3"
                      onClick={() => setTabActiva('usuarios')}
                    >
                      Gestionar usuarios
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tabActiva === 'ordenes' && (
            <AdminBoletasSection
              boletas={boletas}
              onBoletaUpdated={(actualizada) =>
                setBoletas((prev) =>
                  prev.map((b) => (b.id === actualizada.id ? actualizada : b))
                )
              }
              onBoletaDeleted={(id) =>
                setBoletas((prev) => prev.filter((b) => b.id !== id))
              }
            />
          )}

          {tabActiva === 'productos' && (
            <AdminProductosSection
              productos={productos}
              categorias={categorias}
              onProductoCreated={(creado) => setProductos((prev) => [creado, ...prev])}
              onProductoUpdated={(actualizado) =>
                setProductos((prev) =>
                  prev.map((p) => (p.id === actualizado.id ? actualizado : p))
                )
              }
              onProductoDeleted={(id) =>
                setProductos((prev) => prev.filter((p) => p.id !== id))
              }
              onReloadProductos={reloadProductos}
            />
          )}

          {tabActiva === 'categorias' && (
            <AdminCategoriasSection
              categorias={categorias}
              onCategoriaCreated={(creada) => setCategorias((prev) => [...prev, creada])}
              onCategoriaUpdated={(actualizada) =>
                setCategorias((prev) =>
                  prev.map((c) => (c.id === actualizada.id ? actualizada : c))
                )
              }
              onCategoriaDeleted={(id) =>
                setCategorias((prev) => prev.filter((c) => c.id !== id))
              }
            />
          )}

          {tabActiva === 'usuarios' && (
            <AdminUsuariosSection
              usuarios={usuarios}
              currentUserId={user?.id ?? null}
              onUsuarioCreated={(creado) => setUsuarios((prev) => [creado, ...prev])}
              onUsuarioUpdated={(actualizado) =>
                setUsuarios((prev) =>
                  prev.map((u) => (u.id === actualizado.id ? actualizado : u))
                )
              }
              onUsuarioDeleted={(id) =>
                setUsuarios((prev) => prev.filter((u) => u.id !== id))
              }
              onReloadUsuarios={reloadUsuarios}
            />
          )}
        </>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <ProtectedRoute allowedRoles={['ADMINISTRADOR']}>
      <AdminContent />
    </ProtectedRoute>
  );
}
