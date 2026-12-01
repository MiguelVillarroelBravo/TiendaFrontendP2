'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../services/api';
import { Rol } from '../types/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getDestinoPorRol(rol: Rol): string {
  if (rol === 'ADMINISTRADOR') return '/admin';
  if (rol === 'VENDEDOR') return '/vendedor';
  return '/';
}

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const validar = (): Record<string, string> => {
    const errores: Record<string, string> = {};
    const correoLimpio = correo.trim();

    if (!correoLimpio) {
      errores.correo = 'El correo electrónico es obligatorio.';
    } else if (!EMAIL_REGEX.test(correoLimpio)) {
      errores.correo = 'Ingresa un correo electrónico válido.';
    }

    if (!contrasena) {
      errores.contrasena = 'La contraseña es obligatoria.';
    }

    return errores;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorGeneral(null);

    const errores = validar();
    setErroresCampo(errores);
    if (Object.keys(errores).length > 0) {
      return;
    }

    setCargando(true);
    try {
      const response = await login(correo.trim(), contrasena);
      router.push(getDestinoPorRol(response.usuario.rol));
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.validationErrors) {
          setErroresCampo(err.validationErrors);
        }
        setErrorGeneral(err.message);
      } else {
        setErrorGeneral('Ocurrió un error inesperado al iniciar sesión.');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="container my-4">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <div className="p-4 p-md-5 rounded-4 bg-white shadow-glam">
            <h2 className="fw-bold mb-2 text-center" style={{ color: '#c2185b' }}>
              Iniciar sesión
            </h2>
            <p className="text-muted text-center mb-4">
              Ingresa con tu cuenta de Norbert Makeup
            </p>

            {errorGeneral && (
              <div className="alert alert-danger" role="alert">
                {errorGeneral}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="correo" className="form-label fw-semibold">
                  Correo electrónico
                </label>
                <input
                  id="correo"
                  name="correo"
                  type="email"
                  autoComplete="email"
                  placeholder="tu@correo.cl"
                  aria-describedby="login-correo-ayuda"
                  className={`form-control ${erroresCampo.correo ? 'is-invalid' : ''}`}
                  value={correo}
                  onChange={(e) => {
                    setCorreo(e.target.value);
                    if (erroresCampo.correo) {
                      setErroresCampo((prev) => ({ ...prev, correo: '' }));
                    }
                  }}
                  disabled={cargando}
                />
                <div id="login-correo-ayuda" className="form-text">
                  Ingresa el correo electrónico registrado en tu cuenta.
                </div>
                {erroresCampo.correo && (
                  <div className="invalid-feedback">{erroresCampo.correo}</div>
                )}
              </div>

              <div className="mb-4">
                <label htmlFor="contrasena" className="form-label fw-semibold">
                  Contraseña
                </label>
                <input
                  id="contrasena"
                  name="contrasena"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-describedby="login-contrasena-ayuda"
                  className={`form-control ${erroresCampo.contrasena ? 'is-invalid' : ''}`}
                  value={contrasena}
                  onChange={(e) => {
                    setContrasena(e.target.value);
                    if (erroresCampo.contrasena) {
                      setErroresCampo((prev) => ({ ...prev, contrasena: '' }));
                    }
                  }}
                  disabled={cargando}
                />
                <div id="login-contrasena-ayuda" className="form-text">
                  Tu contraseña distingue entre mayúsculas y minúsculas.
                </div>
                {erroresCampo.contrasena && (
                  <div className="invalid-feedback">{erroresCampo.contrasena}</div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-glam w-100 py-2"
                style={{ borderRadius: '25px' }}
                disabled={cargando}
              >
                {cargando ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    />
                    Ingresando...
                  </>
                ) : (
                  'Iniciar sesión'
                )}
              </button>
            </form>

            <hr className="my-4" />

            <p className="text-center text-muted mb-0">
              ¿No tienes una cuenta?{' '}
              <Link
                href="/registro"
                className="fw-semibold text-decoration-none"
                style={{ color: '#c2185b' }}
              >
                Regístrate aquí
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
