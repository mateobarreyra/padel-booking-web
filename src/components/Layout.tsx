import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/apiClient";
import type { HealthResponse } from "../types/api";

export type VistaActiva =
  | "dashboard"
  | "disponibilidad"
  | "reservas"
  | "admin-canchas"
  | "reportes";

interface LayoutProps {
  vista: VistaActiva;
  onCambiarVista: (vista: VistaActiva) => void;
  children: ReactNode;
}

const TITULOS: Record<VistaActiva, string> = {
  dashboard: "Panel General",
  disponibilidad: "Canchas y Disponibilidad Horaria",
  reservas: "Mis Reservas y Turnos",
  "admin-canchas": "Administración de Canchas",
  reportes: "Cierre Financiero Mensual (PDF / CSV)",
};

export function Layout({ vista, onCambiarVista, children }: LayoutProps) {
  const { user, logout } = useAuth();
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
  }, [vista]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-icon">PB</div>
            <div>
              <div className="brand-title">Padel Booking</div>
              <div className="brand-sub">Gestión de Turnos</div>
            </div>
          </div>

          <div className="nav-group">
            <div className="nav-section-label">Operación</div>
            <button
              className={`nav-btn ${vista === "dashboard" ? "active" : ""}`}
              onClick={() => onCambiarVista("dashboard")}
            >
              Dashboard
            </button>
            <button
              className={`nav-btn ${vista === "disponibilidad" ? "active" : ""}`}
              onClick={() => onCambiarVista("disponibilidad")}
            >
              Reservar Cancha
            </button>
            <button
              className={`nav-btn ${vista === "reservas" ? "active" : ""}`}
              onClick={() => onCambiarVista("reservas")}
            >
              {user?.rol === "admin" ? "Todas las Reservas" : "Mis Reservas"}
            </button>

            {user?.rol === "admin" && (
              <>
                <div className="nav-section-label">Administración</div>
                <button
                  className={`nav-btn ${
                    vista === "admin-canchas" ? "active" : ""
                  }`}
                  onClick={() => onCambiarVista("admin-canchas")}
                >
                  Gestionar Canchas
                </button>
                <button
                  className={`nav-btn ${vista === "reportes" ? "active" : ""}`}
                  onClick={() => onCambiarVista("reportes")}
                >
                  Reportes Financieros
                </button>
              </>
            )}
          </div>
        </div>

        <div className="card" style={{ padding: "0.9rem" }}>
          <div style={{ fontSize: "0.85rem", fontWeight: 600 }}>
            {user?.nombre}
          </div>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--text-secondary)",
              marginBottom: "0.65rem",
            }}
          >
            {user?.email}
          </div>
          <button
            className="btn btn-secondary btn-sm"
            style={{ width: "100%" }}
            onClick={logout}
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <h1 style={{ fontSize: "1.15rem", fontWeight: 700 }}>
            {TITULOS[vista]}
          </h1>

          <div className="topbar-right">
            {health?.status === "ok" ? (
              <span className="badge badge-success">
                API Online · DB {health.checks.database.latency_ms} ms
              </span>
            ) : (
              <span className="badge badge-danger">API Sin Conexión</span>
            )}
            <span className="badge badge-info">
              Rol: {user?.rol.toUpperCase()}
            </span>
          </div>
        </header>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}