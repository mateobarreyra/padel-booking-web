export type RolUsuario = "jugador" | "admin";

export interface User {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Cancha {
  id: number;
  nombre: string;
  superficie: "cesped_sintetico" | "cemento" | "cristal";
  techada: boolean;
  precio_hora: number;
  activa: boolean;
}

export interface SlotDisponibilidad {
  inicio_at: string;
  fin_at: string;
  disponible: boolean;
}

export interface DisponibilidadResponse {
  cancha_id: number;
  cancha_nombre: string;
  fecha: string;
  slots: SlotDisponibilidad[];
}

export type EstadoReserva = "pendiente" | "confirmado" | "cancelado";

export interface Reserva {
  id: number;
  estado: EstadoReserva;
  inicio_at: string;
  fin_at: string;
  monto_total: number;
  iva: number;
  neto: number;
  idempotency_key: string | null;
  cancha: {
    id: number;
    nombre: string;
    superficie: string;
    techada: boolean;
  };
  jugador: {
    id: number;
    nombre: string;
    email: string;
  };
  created_at: string;
}

export interface PagyMeta {
  count: number;
  page: number;
  items: number;
  pages: number;
  prev: number | null;
  next: number | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PagyMeta;
}

export interface ReporteFacturacion {
  periodo: string;
  cantidad_reservas_confirmadas: number;
  totales: {
    neto: number;
    iva_21: number;
    bruto: number;
  };
  desglose_por_cancha: Array<{
    cancha_id: number;
    cancha_nombre: string;
    cantidad_turnos: number;
    total_neto: number;
    total_iva: number;
    total_bruto: number;
  }>;
  detalle: Array<{
    reserva_id: number;
    fecha: string;
    cancha: string;
    jugador: string;
    neto: number;
    iva: number;
    monto_total: number;
  }>;
}

export interface HealthResponse {
  status: "ok" | "degraded";
  service: string;
  timestamp: string;
  checks: {
    database: {
      status: "up" | "down";
      latency_ms?: number;
      error?: string;
    };
  };
}