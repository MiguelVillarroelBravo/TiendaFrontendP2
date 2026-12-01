'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface Articulo {
  id: string;
  categoria: string;
  titulo: string;
  fecha: string;
  resumen: string;
  contenido: string[];
}

const ARTICULOS: Articulo[] = [
  {
    id: 'base-perfecta',
    categoria: 'Rostro',
    titulo: 'Cómo elegir la base perfecta para tu tono de piel',
    fecha: '12 de noviembre de 2026',
    resumen:
      'Tres pasos simples para encontrar una base que se vea natural y dure todo el día.',
    contenido: [
      'Lo primero es identificar tu subtono: frío, cálido o neutro. Una forma rápida es mirar las venas de tu muñeca. Si se ven azuladas, tu subtono suele ser frío; si se ven verdosas, cálido; y si no logras distinguirlo, probablemente seas neutro.',
      'Luego prueba la base en la línea de la mandíbula, no en la mano. El tono correcto es el que desaparece al mezclarlo con tu cuello y tu rostro. Si puedes, revisa el resultado con luz natural.',
      'Por último, piensa en el acabado. Las pieles secas se ven mejor con bases luminosas o hidratantes, mientras que las pieles grasas agradecen acabados mate y un buen sellado con polvo compacto.',
    ],
  },
  {
    id: 'rutina-rapida',
    categoria: 'Tips',
    titulo: 'Rutina de maquillaje en 5 pasos para días con poco tiempo',
    fecha: '5 de noviembre de 2026',
    resumen:
      'Un look fresco y pulido en menos de diez minutos, con solo lo esencial.',
    contenido: [
      'Paso 1: unifica el tono con una base ligera o un corrector, solo donde lo necesites: ojeras, zona alrededor de la nariz y pequeñas imperfecciones.',
      'Paso 2: añade un toque de rubor en las mejillas, difuminado hacia las sienes. Es el gesto que más vida le da al rostro.',
      'Paso 3: define las cejas con pequeños trazos que sigan la dirección natural del vello. Paso 4: aplica máscara de pestañas desde la raíz hacia las puntas. Paso 5: termina con un labial o gloss hidratante en el tono que más te guste.',
    ],
  },
  {
    id: 'cuidado-brochas',
    categoria: 'Accesorios',
    titulo: 'Cómo limpiar y cuidar tus brochas de maquillaje',
    fecha: '28 de octubre de 2026',
    resumen:
      'Unas brochas limpias mejoran el resultado del maquillaje y cuidan tu piel.',
    contenido: [
      'Lo ideal es lavar las brochas de base y corrector una vez por semana, y las de sombras cada dos semanas. Usa agua tibia y un jabón suave, masajeando las cerdas contra la palma de tu mano.',
      'Enjuaga hasta que el agua salga transparente, evitando mojar la unión entre las cerdas y el mango, ya que el agua puede aflojar el pegamento.',
      'Para secar, presiona con una toalla, devuelve la forma a las cerdas y déjalas secar en horizontal o con las cerdas hacia abajo. Nunca las guardes húmedas.',
    ],
  },
  {
    id: 'labial-duradero',
    categoria: 'Labios',
    titulo: 'Labiales mate: cómo lograr que duren todo el día',
    fecha: '20 de octubre de 2026',
    resumen:
      'Prepara tus labios y aplica en capas para un color intenso y sin transferencia.',
    contenido: [
      'Todo comienza con labios hidratados. Exfolia suavemente y aplica un bálsamo, pero retira el exceso con un pañuelo antes de maquillar para que el color se adhiera mejor.',
      'Aplica el labial en capas finas. Después de la primera capa, presiona un pañuelo sobre los labios, cubre con un poco de polvo translúcido y aplica una segunda capa.',
      'Si comes o bebes durante el día, retoca solo el centro de los labios y difumina hacia los bordes con el dedo. Así el color se ve parejo y natural.',
    ],
  },
];

export default function Blog() {
  const [abierto, setAbierto] = useState<string | null>(null);

  const alternar = (id: string) => setAbierto((actual) => (actual === id ? null : id));

  return (
    <div className="container my-4">
      <section className="text-center mb-4" aria-labelledby="blog-titulo">
        <h1 id="blog-titulo" className="fw-bold" style={{ color: '#c2185b' }}>
          Blog Norbert Makeup
        </h1>
        <p className="text-muted mb-0">
          Consejos, tendencias y guías para sacarle el máximo partido a tu maquillaje
        </p>
      </section>

      <section className="row g-4 mb-5" aria-label="Artículos del blog">
        {ARTICULOS.map((articulo) => {
          const expandido = abierto === articulo.id;
          return (
            <div key={articulo.id} className="col-12 col-md-6">
              <article className="p-4 product-card-glam shadow-glam h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="badge badge-gold">{articulo.categoria}</span>
                  <small className="text-muted">{articulo.fecha}</small>
                </div>
                <h4 className="fw-bold fs-5 mb-2">{articulo.titulo}</h4>
                <p className="text-muted mb-3">{articulo.resumen}</p>

                {expandido && (
                  <div className="mb-3">
                    {articulo.contenido.map((parrafo, i) => (
                      <p key={i} className="mb-2">
                        {parrafo}
                      </p>
                    ))}
                  </div>
                )}

                <div className="mt-auto">
                  <button
                    type="button"
                    className={`btn btn-sm px-4 ${expandido ? 'btn-outline-secondary' : 'btn-glam'}`}
                    aria-expanded={expandido}
                    onClick={() => alternar(articulo.id)}
                  >
                    {expandido ? 'Cerrar artículo' : 'Leer artículo'}
                  </button>
                </div>
              </article>
            </div>
          );
        })}
      </section>

      <section className="p-4 rounded-4 bg-white shadow-glam text-center" aria-label="Ir al catálogo">
        <h5 className="fw-bold mb-2" style={{ color: '#c2185b' }}>
          ¿Te gustó lo que leíste?
        </h5>
        <p className="text-muted mb-3">
          Encuentra los productos que mencionamos en nuestro catálogo.
        </p>
        <Link href="/categorias" className="btn btn-glam px-4">
          Ir al catálogo
        </Link>
      </section>
    </div>
  );
}
