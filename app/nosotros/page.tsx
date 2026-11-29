import Link from 'next/link';

const VALORES = [
  {
    titulo: 'Calidad',
    texto:
      'Seleccionamos cada producto pensando en su rendimiento, su duración y el resultado que logra sobre la piel.',
  },
  {
    titulo: 'Cercanía',
    texto:
      'Te acompañamos antes y después de tu compra: si tienes dudas, escríbenos y te ayudamos a elegir.',
  },
  {
    titulo: 'Variedad',
    texto:
      'Desde lo básico de todos los días hasta looks más atrevidos, con opciones para distintos tonos y estilos.',
  },
  {
    titulo: 'Confianza',
    texto:
      'Precios claros, stock actualizado en tiempo real y un proceso de compra simple y seguro.',
  },
];

const CATEGORIAS = [
  { nombre: 'Rostro', detalle: 'Bases, correctores, polvos, rubores e iluminadores' },
  { nombre: 'Labios', detalle: 'Labiales mate, glosses y tratamientos labiales' },
  { nombre: 'Ojos', detalle: 'Sombras, máscaras de pestañas y delineadores' },
  { nombre: 'Cejas', detalle: 'Lápices, geles y productos para definir tu mirada' },
  { nombre: 'Accesorios', detalle: 'Brochas, esponjas y herramientas profesionales' },
];

export default function Nosotros() {
  return (
    <div className="container my-4">
      <div className="text-center mb-5">
        <span className="badge badge-gold mb-3">Sobre nosotros</span>
        <h1 className="fw-bold" style={{ color: '#c2185b' }}>
          Norbert Makeup
        </h1>
        <p className="lead text-muted mx-auto" style={{ maxWidth: '720px' }}>
          Maquillaje pensado para resaltar tu belleza natural, con productos de calidad y una
          experiencia de compra simple desde cualquier dispositivo.
        </p>
      </div>

      <div className="row g-4 mb-5">
        <div className="col-12 col-lg-6">
          <div className="p-4 rounded-4 bg-white shadow-glam h-100">
            <h3 className="fw-bold mb-3" style={{ color: '#c2185b' }}>
              Nuestra historia
            </h3>
            <p>
              Norbert Makeup nació de una idea sencilla: que encontrar el maquillaje ideal no
              debería ser complicado. Queríamos una tienda donde pudieras explorar el catálogo con
              calma, comparar productos y comprar con la tranquilidad de saber que lo que ves es lo
              que hay disponible.
            </p>
            <p className="mb-0">
              Hoy reunimos en un solo lugar productos para rostro, labios, ojos, cejas y accesorios,
              y seguimos creciendo junto a nuestra comunidad de clientas y clientes.
            </p>
          </div>
        </div>
        <div className="col-12 col-lg-6">
          <div className="row g-4 h-100">
            <div className="col-12">
              <div className="p-4 rounded-4 bg-white shadow-glam h-100">
                <h4 className="fw-bold mb-2" style={{ color: '#c2185b' }}>
                  Misión
                </h4>
                <p className="mb-0">
                  Ofrecer maquillaje de calidad a precios accesibles, con una atención cercana que
                  ayude a cada persona a sentirse segura y cómoda con su estilo.
                </p>
              </div>
            </div>
            <div className="col-12">
              <div className="p-4 rounded-4 bg-white shadow-glam h-100">
                <h4 className="fw-bold mb-2" style={{ color: '#c2185b' }}>
                  Visión
                </h4>
                <p className="mb-0">
                  Ser la tienda de maquillaje online preferida por quienes buscan variedad,
                  confianza y una experiencia de compra sin complicaciones.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <h3 className="fw-bold text-center mb-4" style={{ color: '#c2185b' }}>
        Nuestros valores
      </h3>
      <div className="row g-4 mb-5">
        {VALORES.map((valor) => (
          <div key={valor.titulo} className="col-12 col-sm-6 col-lg-3">
            <div className="p-4 product-card-glam shadow-glam h-100">
              <h5 className="fw-bold mb-2">{valor.titulo}</h5>
              <p className="text-muted small mb-0">{valor.texto}</p>
            </div>
          </div>
        ))}
      </div>

      <h3 className="fw-bold text-center mb-4" style={{ color: '#c2185b' }}>
        Qué encontrarás en la tienda
      </h3>
      <div className="row g-3 mb-5">
        {CATEGORIAS.map((cat) => (
          <div key={cat.nombre} className="col-12 col-md-6 col-lg-4">
            <div className="p-3 rounded-4 bg-white shadow-glam h-100">
              <span className="badge badge-gold mb-2">{cat.nombre}</span>
              <p className="text-muted small mb-0">{cat.detalle}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 p-md-5 rounded-4 bg-white shadow-glam text-center">
        <h4 className="fw-bold mb-2" style={{ color: '#c2185b' }}>
          ¿Lista para encontrar tu próximo favorito?
        </h4>
        <p className="text-muted mb-4">
          Explora el catálogo completo o escríbenos si necesitas ayuda para elegir.
        </p>
        <div className="d-flex flex-column flex-sm-row justify-content-center gap-2">
          <Link href="/categorias" className="btn btn-glam px-4">
            Ver catálogo
          </Link>
          <Link href="/contacto" className="btn btn-outline-secondary px-4">
            Contáctanos
          </Link>
        </div>
      </div>
    </div>
  );
}
