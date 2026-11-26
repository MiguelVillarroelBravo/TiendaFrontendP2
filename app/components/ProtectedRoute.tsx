'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { Rol } from '../types/api';

interface ProtectedRouteProps {
  allowedRoles?: Rol[];
  children: React.ReactNode;
}

export default function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading, hasRole } = useAuth();

  if (isLoading) {
    return (
      <div className="container my-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <div className="p-5 rounded-4 bg-white shadow-glam text-center">
              <div
                className="spinner-border mb-3"
                role="status"
                style={{ color: '#c2185b' }}
              >
                <span className="visually-hidden">Verificando sesión...</span>
              </div>
              <p className="mb-0 fw-semibold text-muted">Verificando sesión...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container my-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <div className="p-4 p-md-5 rounded-4 bg-white shadow-glam text-center">
              <h2 className="fw-bold mb-2" style={{ color: '#c2185b' }}>
                Acceso restringido
              </h2>
              <p className="text-muted mb-4">
                Debes iniciar sesión para acceder a esta sección.
              </p>
              <Link href="/login" className="btn btn-glam px-4 py-2">
                Iniciar sesión
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (allowedRoles && allowedRoles.length > 0 && !hasRole(...allowedRoles)) {
    return (
      <div className="container my-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <div className="p-4 p-md-5 rounded-4 bg-white shadow-glam text-center">
              <span className="badge badge-gold mb-3">Error 403</span>
              <h2 className="fw-bold mb-2" style={{ color: '#c2185b' }}>
                Acceso Denegado (403)
              </h2>
              <p className="text-muted mb-3">
                No tienes permisos suficientes para acceder a esta vista.
              </p>
              {user && (
                <p className="small text-secondary mb-4">
                  Rol actual:{' '}
                  <strong data-testid="current-role">{user.rol}</strong>
                </p>
              )}
              <Link href="/" className="btn btn-glam px-4 py-2">
                Volver al inicio
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
