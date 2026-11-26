export type Rol = 'ADMINISTRADOR' | 'VENDEDOR' | 'CLIENTE';

export type EstadoBoleta =
  | 'PENDIENTE'
  | 'PAGADA'
  | 'ENVIADA'
  | 'ENTREGADA'
  | 'CANCELADA';

export interface UsuarioAuth {
  id: number;
  run: string | null;
  nombre: string;
  apellido: string;
  correo: string;
  direccion: string | null;
  rol: Rol;
  activo: boolean;
}

export type UsuarioResponse = UsuarioAuth;

export interface UsuarioDto extends UsuarioAuth {
  fechaCreacion: string;
}

export interface UsuarioCreatePayload {
  run?: string;
  nombre: string;
  apellido: string;
  correo: string;
  contrasena: string;
  direccion?: string;
  rol: Rol;
  activo?: boolean;
}

export interface UsuarioUpdatePayload {
  run?: string;
  nombre: string;
  apellido: string;
  correo: string;
  contrasena?: string;
  direccion?: string;
  rol: Rol;
  activo: boolean;
}

export interface AuthResponse {
  token: string;
  tipo: 'Bearer';
  expiraEnMs: number;
  usuario: UsuarioAuth;
}

export interface RegisterPayload {
  nombre: string;
  apellido: string;
  correo: string;
  contrasena: string;
  run?: string;
  direccion?: string;
}

export interface LoginPayload {
  correo: string;
  contrasena: string;
}

export interface ErrorResponseDto {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  validationErrors?: Record<string, string>;
}

export interface CategoriaDto {
  id: number;
  nombre: string;
  descripcion: string | null;
  activa: boolean;
}

export interface CategoriaPayload {
  nombre: string;
  descripcion?: string;
  activa?: boolean;
}

export type CategoriaRequest = CategoriaPayload;

export interface ProductoDto {
  id: number;
  nombre: string;
  marca: string | null;
  descripcion: string | null;
  precio: number;
  stock: number;
  disponible: boolean;
  imagenUrl: string | null;
  activo: boolean;
  categoriaId: number;
  categoriaNombre: string;
}

export interface ProductoPayload {
  nombre: string;
  marca: string;
  descripcion?: string;
  precio: number;
  stock: number;
  imagenUrl?: string;
  activo?: boolean;
  categoriaId: number;
}

export type ProductoRequest = ProductoPayload;

export interface ProductoFiltros {
  categoriaId?: number;
  buscar?: string;
  soloActivos?: boolean;
}

export interface DetalleBoletaDto {
  id: number;
  productoId: number;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface BoletaDto {
  id: number;
  numeroBoleta: string;
  usuarioId: number;
  usuarioCorreo: string;
  fechaEmision: string;
  total: number;
  estado: EstadoBoleta;
  nombreCliente: string;
  apellidosCliente: string;
  correoCliente: string;
  calle: string;
  departamento: string | null;
  region: string;
  comuna: string;
  indicaciones: string | null;
  detalles: DetalleBoletaDto[];
}

export interface BoletaCreateItemPayload {
  productoId: number;
  cantidad: number;
}

export interface BoletaCreatePayload {
  nombreCliente: string;
  apellidosCliente: string;
  correoCliente: string;
  calle: string;
  departamento?: string;
  region: string;
  comuna: string;
  indicaciones?: string;
  items: BoletaCreateItemPayload[];
}

export interface BoletaEstadoPayload {
  estado: EstadoBoleta;
}
