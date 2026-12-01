'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../services/api';
import { RegisterPayload } from '../types/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RegistroFormState {
  nombre: string;
  apellido: string;
  correo: string;
  contrasena: string;
  run: string;
  direccion: string;
}

const INICIAL: RegistroFormState = {
  nombre: '',
  apellido: '',
  correo: '',
  contrasena: '',
  run: '',
  direccion: '',
};

export default function RegistroPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [valores, setValores] = useState<RegistroFormState>(INICIAL);
  const [erroresCampo, setErroresCampo] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const validar = (): Record<string, string> => {
    const errores: Record<string, string> = {};

    if (!valores.nombre.trim()) {
      errores.nombre = 'El nombre es obligatorio.';
    }

    if (!valores.apellido.trim()) {
      errores.apellido = 'El apellido es obligatorio.';
    }

    if (!valores.correo.trim()) {
      errores.correo = 'El correo electrónico es obligatorio.';
    } else if (!EMAIL_REGEX.test(valores.correo.trim())) {
      errores.correo = 'Ingresa un correo electrónico válido.';
    }

    if (!valores.contrasena) {
      errores.contrasena = 'La contraseña es obligatoria.';
    } else if (valores.contrasena.length < 6) {
      errores.contrasena = 'La contraseña debe tener al menos 6 caracteres.';
    }

    return errores;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setValores((prev) => ({ ...prev, [name]: value }));
    if (erroresCampo[name]) {
      setErroresCampo((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorGeneral(null);

    const errores = validar();
    setErroresCampo(errores);
    if (Object.keys(errores).length > 0) {
      return;
    }

    const payload: RegisterPayload = {
      nombre: valores.nombre.trim(),
      apellido: valores.apellido.trim(),
      correo: valores.correo.trim(),
      contrasena: valores.contrasena,
      ...(valores.run.trim() ? { run: valores.run.trim() } : {}),
      ...(valores.direccion.trim() ? { direccion: valores.direccion.trim() } : {}),
    };

    setCargando(true);
    try {
      await register(payload);
      router.push('/');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.validationErrors) {
          setErroresCampo(err.validationErrors);
        }
        setErrorGeneral(err.message);
      } else {
        setErrorGeneral('Ocurrió un error inesperado al crear la cuenta.');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="container my-4">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6">
          <div className="p-4 p-md-5 rounded-4 bg-white shadow-glam">
            <h2 className="fw-bold mb-2 text-center" style={{ color: '#c2185b' }}>
              Crear cuenta
            </h2>
            <p className="text-muted text-center mb-4">
              Únete a Norbert Makeup para gestionar tus pedidos
            </p>

            {errorGeneral && (
              <div className="alert alert-danger" role="alert">
                {errorGeneral}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="row">
                <div className="col-12 col-md-6 mb-3">
                  <label htmlFor="nombre" className="form-label fw-semibold">
                    Nombre
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    autoComplete="given-name"
                    placeholder="Ej: Camila"
                    className={`form-control ${erroresCampo.nombre ? 'is-invalid' : ''}`}
                    value={valores.nombre}
                    onChange={handleChange}
                    disabled={cargando}
                  />
                  {erroresCampo.nombre && (
                    <div className="invalid-feedback">{erroresCampo.nombre}</div>
                  )}
                </div>

                <div className="col-12 col-md-6 mb-3">
                  <label htmlFor="apellido" className="form-label fw-semibold">
                    Apellido
                  </label>
                  <input
                    id="apellido"
                    name="apellido"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Ej: Soto"
                    className={`form-control ${erroresCampo.apellido ? 'is-invalid' : ''}`}
                    value={valores.apellido}
                    onChange={handleChange}
                    disabled={cargando}
                  />
                  {erroresCampo.apellido && (
                    <div className="invalid-feedback">{erroresCampo.apellido}</div>
                  )}
                </div>
              </div>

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
                  aria-describedby="registro-correo-ayuda"
                  className={`form-control ${erroresCampo.correo ? 'is-invalid' : ''}`}
                  value={valores.correo}
                  onChange={handleChange}
                  disabled={cargando}
                />
                <div id="registro-correo-ayuda" className="form-text">
                  Usaremos este correo para iniciar sesión y enviarte tus boletas.
                </div>
                {erroresCampo.correo && (
                  <div className="invalid-feedback">{erroresCampo.correo}</div>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="contrasena" className="form-label fw-semibold">
                  Contraseña
                </label>
                <input
                  id="contrasena"
                  name="contrasena"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Mínimo 6 caracteres"
                  aria-describedby="registro-contrasena-ayuda"
                  className={`form-control ${erroresCampo.contrasena ? 'is-invalid' : ''}`}
                  value={valores.contrasena}
                  onChange={handleChange}
                  disabled={cargando}
                />
                <div id="registro-contrasena-ayuda" className="form-text">
                  Debe tener al menos 6 caracteres.
                </div>
                {erroresCampo.contrasena && (
                  <div className="invalid-feedback">{erroresCampo.contrasena}</div>
                )}
              </div>

              <div className="row">
                <div className="col-12 col-md-6 mb-3">
                  <label htmlFor="run" className="form-label fw-semibold">
                    RUN <span className="text-muted fw-normal">(opcional)</span>
                  </label>
                  <input
                    id="run"
                    name="run"
                    type="text"
                    autoComplete="off"
                    placeholder="12.345.678-9"
                    aria-describedby="registro-run-ayuda"
                    className={`form-control ${erroresCampo.run ? 'is-invalid' : ''}`}
                    value={valores.run}
                    onChange={handleChange}
                    disabled={cargando}
                  />
                  <div id="registro-run-ayuda" className="form-text">
                    Formato sugerido: 12.345.678-9.
                  </div>
                  {erroresCampo.run && (
                    <div className="invalid-feedback">{erroresCampo.run}</div>
                  )}
                </div>

                <div className="col-12 col-md-6 mb-3">
                  <label htmlFor="direccion" className="form-label fw-semibold">
                    Dirección <span className="text-muted fw-normal">(opcional)</span>
                  </label>
                  <input
                    id="direccion"
                    name="direccion"
                    type="text"
                    autoComplete="street-address"
                    placeholder="Av. Providencia 1234"
                    aria-describedby="registro-direccion-ayuda"
                    className={`form-control ${erroresCampo.direccion ? 'is-invalid' : ''}`}
                    value={valores.direccion}
                    onChange={handleChange}
                    disabled={cargando}
                  />
                  <div id="registro-direccion-ayuda" className="form-text">
                    Se precargará automáticamente en tus compras.
                  </div>
                  {erroresCampo.direccion && (
                    <div className="invalid-feedback">{erroresCampo.direccion}</div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-glam w-100 py-2 mt-2"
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
                    Creando cuenta...
                  </>
                ) : (
                  'Registrarse'
                )}
              </button>
            </form>

            <hr className="my-4" />

            <p className="text-center text-muted mb-0">
              ¿Ya tienes una cuenta?{' '}
              <Link
                href="/login"
                className="fw-semibold text-decoration-none"
                style={{ color: '#c2185b' }}
              >
                Inicia sesión
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
