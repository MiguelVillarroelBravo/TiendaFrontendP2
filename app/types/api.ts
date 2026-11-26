export type Rol = 'ADMINISTRADOR' | 'VENDEDOR' | 'CLIENTE';

export type EstadoBoleta =
  | 'PENDIENTE'
  | 'PAGADA'
  | 'ENVIADA'
  | 'ENTREGADA'
  | 'ANULADA';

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
  descripcion?: string | null;
  activa?: boolean;
}

export interface ProductoDto {
  id: number;
  codigo?: string | null;
  nombre: string;
  descripcion?: string | null;
  precio: number;
  stock: number;
  stockCritico?: number | null;
  imagenUrl?: string | null;
  activo?: boolean;
  categoriaId?: number | null;
  categoriaNombre?: string | null;
  categoria?: CategoriaDto | null;
}

export interface DetalleBoletaDto {
  id?: number;
  productoId: number;
  productoNombre?: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface BoletaDto {
  id: number;
  numeroBoleta?: string;
  fechaEmision: string;
  total: number;
  estado: EstadoBoleta;
  direccionEnvio?: string | null;
  usuarioId?: number;
  usuarioNombre?: string;
  usuarioCorreo?: string;
  detalles: DetalleBoletaDto[];
}

export interface BoletaCreateItemPayload {
  productoId: number;
  cantidad: number;
}

export interface BoletaCreatePayload {
  direccionEnvio?: string;
  detalles: BoletaCreateItemPayload[];
}
