import { Product } from '../context/CartContext';
import { ApiError } from '../services/api';
import {
  BoletaCreateItemPayload,
  BoletaDto,
  EstadoBoleta,
  ProductoDto,
} from '../types/api';

export const ESTADOS_BOLETA: readonly EstadoBoleta[] = [
  'PENDIENTE',
  'PAGADA',
  'ENVIADA',
  'ENTREGADA',
  'CANCELADA',
];

export function claseBadgeEstado(estado: EstadoBoleta): string {
  switch (estado) {
    case 'PAGADA':
      return 'bg-success';
    case 'ENVIADA':
      return 'bg-info text-dark';
    case 'ENTREGADA':
      return 'bg-primary';
    case 'CANCELADA':
      return 'bg-danger';
    case 'PENDIENTE':
    default:
      return 'bg-warning text-dark';
  }
}

export function formatearDireccionBoleta(
  boleta: Pick<BoletaDto, 'calle' | 'departamento' | 'comuna' | 'region'>
): string {
  const depto = boleta.departamento ? `, Depto ${boleta.departamento}` : '';
  return `${boleta.calle}${depto}, ${boleta.comuna}, ${boleta.region}`;
}

export function formatearMensajeApiError(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    if (err.validationErrors && Object.keys(err.validationErrors).length > 0) {
      const detalles = Object.entries(err.validationErrors)
        .map(([campo, msg]) => `${campo}: ${msg}`)
        .join(' | ');
      return `${err.message} (${detalles})`;
    }
    return err.message;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

/**
 * Formatea un monto numérico en pesos chilenos (ej: 6999 -> "$6.999").
 */
export function formatearPrecioCLP(valor: number): string {
  const entero = Math.round(Number.isFinite(valor) ? valor : 0);
  const negativo = entero < 0;
  const digitos = Math.abs(entero)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${negativo ? '-' : ''}$${digitos}`;
}

/**
 * Adapta un ProductoDto del backend REST al formato Product usado por el catálogo y carrito.
 */
export function mapProductoDtoToProduct(dto: ProductoDto): Product {
  return {
    id: String(dto.id),
    category: dto.categoriaNombre || 'Sin categoría',
    name: dto.nombre,
    price: formatearPrecioCLP(dto.precio),
    stocked: Boolean(dto.disponible),
    stock: dto.stock,
    marca: dto.marca ?? undefined,
    descripcion: dto.descripcion ?? undefined,
    imagenUrl: dto.imagenUrl ?? undefined,
    categoriaId: dto.categoriaId,
    precioNumerico: dto.precio,
  };
}

/**
 * Agrupa ítems repetidos del carrito por productoId numérico sumando cantidades
 * para enviar un payload limpio a POST /api/v1/boletas.
 */
export function agruparItemsCarrito(items: Product[]): BoletaCreateItemPayload[] {
  const cantidadesPorId = new Map<number, number>();

  for (const item of items) {
    const productoId = Number(item.id);
    if (!Number.isInteger(productoId) || productoId <= 0) {
      continue;
    }
    cantidadesPorId.set(productoId, (cantidadesPorId.get(productoId) ?? 0) + 1);
  }

  return Array.from(cantidadesPorId.entries()).map(([productoId, cantidad]) => ({
    productoId,
    cantidad,
  }));
}

/**
 * Formatea una fecha ISO del backend en formato chileno legible.
 */
export function formatearFechaCL(fechaIso: string): string {
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) {
    return fechaIso;
  }
  return fecha.toLocaleString('es-CL', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Retorna la URL de imagen de un producto, priorizando imagenUrl externa si viene definida
 * y usando una ilustración SVG local según la categoría como fallback.
 */
export function obtenerImagenProducto(product: {
  imagenUrl?: string | null;
  category?: string;
}): string {
  const urlPersonalizada = product.imagenUrl?.trim();
  if (urlPersonalizada) {
    return urlPersonalizada;
  }

  const categoriaNormalizada = (product.category ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (categoriaNormalizada.includes('rostro')) {
    return '/images/cat-rostro.svg';
  }
  if (categoriaNormalizada.includes('labio')) {
    return '/images/cat-labios.svg';
  }
  if (categoriaNormalizada.includes('ojo')) {
    return '/images/cat-ojos.svg';
  }
  if (categoriaNormalizada.includes('accesorio')) {
    return '/images/cat-accesorios.svg';
  }
  if (categoriaNormalizada.includes('ceja')) {
    return '/images/cat-cejas.svg';
  }

  return '/images/cat-default.svg';
}
