import { Product } from '../context/CartContext';
import { BoletaCreateItemPayload, ProductoDto } from '../types/api';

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
