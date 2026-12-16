import type {
  AuthResponse,
  Cancha,
  DisponibilidadResponse,
  HealthResponse,
  PaginatedResponse,
  ReporteFacturacion,
  Reserva,
  User,
} from "../types/api";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const TOKEN_KEY = "padel_booking_jwt";

export class ApiError extends Error {
  status: number;
  code: string;
  details?: string[];

  constructor(status: number, code: string, message: string, details?: string[]) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  includeAuth = true
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (includeAuth) {
    const token = getStoredToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = payload?.error || {};
    throw new ApiError(
      response.status,
      err.code || "http_error",
      err.message || `Error HTTP ${response.status}`,
      err.details
    );
  }

  return payload as T;
}

export const api = {
  health: () => request<HealthResponse>("/health", {}, false),

  login: (email: string, password: string) =>
    request<AuthResponse>(
      "/api/v1/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
      false
    ),

  register: (data: {
    nombre: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) =>
    request<AuthResponse>(
      "/api/v1/auth/register",
      {
        method: "POST",
        body: JSON.stringify(data),
      },
      false
    ),

  me: () => request<{ user: User }>("/api/v1/auth/me"),

  getCanchas: () => request<{ data: Cancha[] }>("/api/v1/canchas"),

  getDisponibilidad: (canchaId: number, fecha: string) =>
    request<{ data: DisponibilidadResponse }>(
      `/api/v1/canchas/${canchaId}/disponibilidad?fecha=${encodeURIComponent(fecha)}`
    ),

  createCancha: (data: Omit<Cancha, "id">) =>
    request<{ data: Cancha }>("/api/v1/canchas", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateCancha: (id: number, data: Partial<Omit<Cancha, "id">>) =>
    request<{ data: Cancha }>(`/api/v1/canchas/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteCancha: (id: number) =>
    request<void>(`/api/v1/canchas/${id}`, { method: "DELETE" }),

  getReservas: (params: {
    page?: number;
    items?: number;
    estado?: string;
    desde?: string;
    hasta?: string;
  }) => {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.items) query.set("items", String(params.items));
    if (params.estado) query.set("estado", params.estado);
    if (params.desde) query.set("desde", params.desde);
    if (params.hasta) query.set("hasta", params.hasta);
    const qs = query.toString();
    return request<PaginatedResponse<Reserva>>(
      `/api/v1/reservas${qs ? `?${qs}` : ""}`
    );
  },

  createReserva: (
    data: { cancha_id: number; inicio_at: string; duracion_horas: number },
    idempotencyKey: string
  ) =>
    request<{ data: Reserva }>("/api/v1/reservas", {
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
      body: JSON.stringify(data),
    }),

  confirmarReserva: (id: number) =>
    request<{ data: Reserva }>(`/api/v1/reservas/${id}/confirmar`, {
      method: "PATCH",
    }),

  cancelarReserva: (id: number) =>
    request<{ data: Reserva }>(`/api/v1/reservas/${id}/cancelar`, {
      method: "PATCH",
    }),

  getReporteFacturacion: (anio: number, mes: number) =>
    request<{ data: ReporteFacturacion }>(
      `/api/v1/reportes/facturacion?anio=${anio}&mes=${mes}&formato=json`
    ),

  descargarReporteArchivo: async (
    anio: number,
    mes: number,
    formato: "csv" | "pdf"
  ) => {
    const token = getStoredToken();
    const response = await fetch(
      `${API_URL}/api/v1/reportes/facturacion?anio=${anio}&mes=${mes}&formato=${formato}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );

    if (!response.ok) {
      throw new ApiError(
        response.status,
        "download_error",
        "No se pudo descargar el reporte"
      );
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    const periodo = `${anio}-${String(mes).padStart(2, "0")}`;
    link.href = url;
    link.download = `facturacion_${periodo}.${formato}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};