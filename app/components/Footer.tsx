import Link from 'next/link';

const ENLACES_FOOTER = [
  { href: '/', texto: 'Inicio' },
  { href: '/categorias', texto: 'Categorías' },
  { href: '/ofertas', texto: 'Ofertas' },
  { href: '/nosotros', texto: 'Nosotros' },
  { href: '/blog', texto: 'Blog' },
  { href: '/contacto', texto: 'Contacto' },
];

export default function Footer() {
  return (
    <footer
      className="bg-white shadow-glam mt-5 pt-4 pb-3 border-top"
      style={{ borderTopColor: 'rgba(212, 175, 55, 0.35)' }}
    >
      <div className="container">
        <div className="row g-4 pb-3">
          <div className="col-12 col-md-4">
            <h5
              className="fw-bold mb-2"
              style={{ color: '#c2185b', letterSpacing: '0.8px' }}
            >
              Norbert Makeup
            </h5>
            <p className="text-muted small mb-2">
              Tienda especializada en maquillaje para rostro, labios, ojos, cejas y accesorios.
              Calidad, cercanía y estilo pensados para resaltar tu belleza natural.
            </p>
            <span className="badge badge-gold">Belleza &amp; Estilo</span>
          </div>

          <div className="col-12 col-sm-6 col-md-4">
            <h6 className="fw-bold mb-2" style={{ color: '#6d0b34' }}>
              Explora la tienda
            </h6>
            <nav aria-label="Enlaces del pie de página">
              <ul className="list-unstyled row row-cols-2 g-1 small mb-0">
                {ENLACES_FOOTER.map((enlace) => (
                  <li key={enlace.href} className="col">
                    <Link
                      href={enlace.href}
                      className="text-decoration-none text-secondary fw-medium"
                    >
                      {enlace.texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="col-12 col-sm-6 col-md-4">
            <h6 className="fw-bold mb-2" style={{ color: '#6d0b34' }}>
              Contacto y horarios
            </h6>
            <ul className="list-unstyled small text-muted mb-0">
              <li className="mb-1">
                <strong>Correo:</strong> contacto@norbertmakeup.cl
              </li>
              <li className="mb-1">
                <strong>Teléfono:</strong> +56 2 2345 6789
              </li>
              <li className="mb-1">
                <strong>Dirección:</strong> Av. Providencia 1234, Santiago, Chile
              </li>
              <li>
                <strong>Horario:</strong> Lun a Vie 09:00–19:00 hrs · Sáb 10:00–14:00 hrs
              </li>
            </ul>
          </div>
        </div>

        <hr className="my-2" style={{ borderColor: 'rgba(194, 24, 91, 0.15)' }} />

        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 pt-2 small text-muted">
          <span>© 2026 Norbert Makeup. Todos los derechos reservados.</span>
          <span>Despachos a todo Chile</span>
        </div>
      </div>
    </footer>
  );
}
