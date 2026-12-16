import { useEffect, useState } from "react";
import { api, ApiError } from "../services/apiClient";
import type { ReporteFacturacion } from "../types/api";

export function ReportesPage() {
  const hoy = new Date();
  const [anio, setAnio] = useState(hoy.getFullYear());
  const [mes, setMes] = useState(hoy.getMonth() + 1);
  const [reporte, setReporte] = useState<ReporteFacturacion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [descargando, setDescargando] = useState<"csv" | "pdf" | null>(null);

  const cargar = async (a: number, m: number) => {
    setError(null);
    try {
      const res = await api.getReporteFacturacion(a, m);
      setReporte(res.data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Error cargando el reporte."
      );
    }
  };

  useEffect(() => {
    cargar(anio, mes);
  }, [anio, mes]);

  const descargar = async (formato: "csv" | "pdf") => {
    setDescargando(formato);
    setError(null);
    try {
      await api.descargarReporteArchivo(anio, mes, formato);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Error al descargar.");
    } finally {
      setDescargando(null);
    }
  };

  return (
    <>
      <div className="card">
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
            <input
              type="number"
              min="2020"
              max="2100"
              value={anio}
              onChange={(e) => setAnio(Number(e.target.value))}
              style={{ width: 100 }}
            />
            <select
              value={mes}
              onChange={(e) => setMes(Number(e.target.value))}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  Mes {String(m).padStart(2, "0")}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              className="btn btn-secondary btn-sm"
              disabled={descargando !== null}
              onClick={() => descargar("csv")}
            >
              {descargando === "csv" ? "Generando..." : "Exportar CSV"}
            </button>
            <button
              className="btn btn-primary btn-sm"
              disabled={descargando !== null}
              onClick={() => descargar("pdf")}
            >
              {descargando === "pdf" ? "Generando..." : "Exportar PDF"}
            </button>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {reporte && (
        <>
          <div className="grid-kpi">
            <div className="card">
              <div className="kpi-label">Turnos confirmados ({reporte.periodo})</div>
              <div className="kpi-value">{reporte.cantidad_reservas_confirmadas}</div>
            </div>
            <div className="card">
              <div className="kpi-label">Total Neto ($)</div>
              <div className="kpi-value">
                $ {reporte.totales.neto.toLocaleString("es-AR")}
              </div>
            </div>
            <div className="card">
              <div className="kpi-label">IVA 21% ($)</div>
              <div className="kpi-value">
                $ {reporte.totales.iva_21.toLocaleString("es-AR")}
              </div>
            </div>
            <div className="card">
              <div className="kpi-label">Total Bruto ($)</div>
              <div className="kpi-value" style={{ color: "var(--accent)" }}>
                $ {reporte.totales.bruto.toLocaleString("es-AR")}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 style={{ fontSize: "1rem" }}>Desglose por cancha</h2>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Cancha</th>
                    <th>Turnos</th>
                    <th>Neto</th>
                    <th>IVA 21%</th>
                    <th>Bruto</th>
                  </tr>
                </thead>
                <tbody>
                  {reporte.desglose_por_cancha.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ color: "var(--text-secondary)" }}>
                        Sin reservas confirmadas en este período.
                      </td>
                    </tr>
                  ) : (
                    reporte.desglose_por_cancha.map((c) => (
                      <tr key={c.cancha_id}>
                        <td>{c.cancha_nombre}</td>
                        <td>{c.cantidad_turnos}</td>
                        <td>$ {c.total_neto.toLocaleString("es-AR")}</td>
                        <td>$ {c.total_iva.toLocaleString("es-AR")}</td>
                        <td>$ {c.total_bruto.toLocaleString("es-AR")}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}