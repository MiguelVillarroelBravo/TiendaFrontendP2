'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

const ENLACES = [
  { href: '/', texto: 'Home' },
  { href: '/categorias', texto: 'Categorías' },
  { href: '/ofertas', texto: 'Ofertas' },
  { href: '/nosotros', texto: 'Nosotros' },
  { href: '/blog', texto: 'Blog' },
  { href: '/contacto', texto: 'Contacto' },
];

export default function Navbar() {
  const [abierto, setAbierto] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
    setAbierto(false);
  };

  return (
    <nav className="navbar navbar-expand-lg py-3 mb-4 bg-white shadow-glam">
      <div className="container">
        <h3 className="fw-bold m-0" style={{ color: '#c2185b', letterSpacing: '1px' }}>
          Norbert Makeup
        </h3>

        <button
          className="navbar-toggler"
          type="button"
          aria-label="Abrir menú"
          aria-expanded={abierto}
          onClick={() => setAbierto(!abierto)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse justify-content-end ${abierto ? 'show' : ''}`}>
          <ul className="navbar-nav align-items-lg-center">
            {ENLACES.map((enlace) => (
              <li className="nav-item" key={enlace.href}>
                <Link
                  href={enlace.href}
                  className="nav-link fw-semibold"
                  style={{ color: '#2c2c2c' }}
                  onClick={() => setAbierto(false)}
                >
                  {enlace.texto}
                </Link>
              </li>
            ))}

            {isAuthenticated && user?.rol === 'CLIENTE' && (
              <li className="nav-item">
                <Link
                  href="/mis-pedidos"
                  className="nav-link fw-semibold"
                  style={{ color: '#c2185b' }}
                  onClick={() => setAbierto(false)}
                >
                  Mis Pedidos
                </Link>
              </li>
            )}

            {isAuthenticated && user?.rol === 'VENDEDOR' && (
              <li className="nav-item">
                <Link
                  href="/vendedor"
                  className="nav-link fw-semibold"
                  style={{ color: '#c2185b' }}
                  onClick={() => setAbierto(false)}
                >
                  Panel Vendedor
                </Link>
              </li>
            )}

            {isAuthenticated && user?.rol === 'ADMINISTRADOR' && (
              <li className="nav-item">
                <Link
                  href="/admin"
                  className="nav-link fw-semibold"
                  style={{ color: '#c2185b' }}
                  onClick={() => setAbierto(false)}
                >
                  Panel Admin
                </Link>
              </li>
            )}
          </ul>

          <div className="d-flex flex-column flex-lg-row align-items-start align-items-lg-center gap-2 ms-lg-3 mt-3 mt-lg-0">
            {!isAuthenticated ? (
              <>
                <Link
                  href="/login"
                  className="btn btn-outline-secondary btn-sm fw-semibold"
                  onClick={() => setAbierto(false)}
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/registro"
                  className="btn btn-glam btn-sm px-3"
                  onClick={() => setAbierto(false)}
                >
                  Registrarse
                </Link>
              </>
            ) : (
              <>
                <span className="fw-semibold small text-dark" data-testid="navbar-user-name">
                  {user?.nombre}
                </span>
                <span className="badge badge-gold" data-testid="navbar-user-role">
                  {user?.rol}
                </span>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm fw-semibold"
                  onClick={handleLogout}
                >
                  Cerrar sesión
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
