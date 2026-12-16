import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/apiClient";
import type { Cancha, ReporteFacturacion, Reserva } from "../types/api";
import type { VistaActiva } from "../components/Layout";

export function DashboardPage({
  onNavegar,
}: {
  onNavegar: (vista: VistaActiva) => void;
}) {
  const { user } = useAuth();
  const [canchas, setCanchas] = useState<Cancha[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [reporte, setReporte] = useState<ReporteFacturacion | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [canchasRes, reservasRes] = await Promise.all([
          api.getCanchas(),
          api.getReservas({ page: 1, items: 5 }),
        ]);
        setCanchas(canchasRes.data);
        setReservas(reservasRes.data);

        if (user?.rol === "admin") {
          const hoy = new Date();
          const repRes = await api.getReporteFacturacion(
            hoy.getFullYear(),
            hoy.getMonth() + 1
          );
          setReporte(repRes.data);
        }
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, [user?.rol]);

  if (cargando) {
    return <div className="card">Cargando resumen...</div>;
  }

  const canchasActivas = canchas.filter((c) => c.activa).length;
  const pendientes = reservas.filter((r) => r.estado === "pendiente").length;
  const confirmadas = reservas.filter((r) => r.estado === "confirmado").length;

  return (
    <>
      <div className="grid-kpi">
        <div className="card">
          <div className="kpi-label">Canchas activas</div>
          <div className="kpi-value">{canchasActivas}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Turnos pendientes (recientes)</div>
          <div className="kpi-value" style={{ color: "var(--warning)" }}>
            {pendientes}
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Turnos confirmados (recientes)</div>
          <div className="kpi-value" style={{ color: "var(--accent)" }}>
            {confirmadas}
          </div>
        </div>
        {user?.rol === "admin" && reporte && (
          <div className="card">
            <div className="kpi-label">Facturación mes ({reporte.periodo})</div>
            <div className="kpi-value">
              $ {reporte.totales.bruto.toLocaleString("es-AR")}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h2 style={{ fontSize: "1rem" }}>Últimas reservas</h2>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => onNavegar("disponibilidad")}
            >
              + Nueva reserva
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => onNavegar("reservas")}
            >
              Ver todas
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Cancha</th>
                <th>Fecha y hora</th>
                <th>Estado</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {reservas.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ color: "var(--text-secondary)" }}>
                    Todavía no hay reservas registradas.
                  </td>
                </tr>
              ) : (
                reservas.map((r) => (
                  <tr key={r.id}>
                    <td>#{r.id}</td>
                    <td>{r.cancha.nombre}</td>
                    <td>{new Date(r.inicio_at).toLocaleString("es-AR")}</td>
                    <td>
                      <span
                        className={`badge ${
                          r.estado === "confirmado"
                            ? "badge-success"
                            : r.estado === "pendiente"
                            ? "badge-warning"
                            : "badge-danger"
                        }`}
                      >
                        {r.estado}
                      </span>
                    </td>
                    <td>$ {r.monto_total.toLocaleString("es-AR")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}