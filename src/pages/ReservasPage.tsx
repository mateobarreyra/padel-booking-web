import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api, ApiError } from "../services/apiClient";
import type { PagyMeta, Reserva } from "../types/api";

export function ReservasPage() {
  const { user } = useAuth();
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [meta, setMeta] = useState<PagyMeta | null>(null);
  const [page, setPage] = useState(1);
  const [estado, setEstado] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const cargar = async (pagina: number, filtroEstado: string) => {
    setCargando(true);
    setError(null);
    try {
      const res = await api.getReservas({
        page: pagina,
        items: 10,
        estado: filtroEstado || undefined,
      });
      setReservas(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Error cargando reservas.");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar(page, estado);
  }, [page, estado]);

  const confirmar = async (id: number) => {
    try {
      await api.confirmarReserva(id);
      await cargar(page, estado);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo confirmar.");
    }
  };

  const cancelar = async (id: number) => {
    try {
      await api.cancelarReserva(id);
      await cargar(page, estado);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo cancelar.");
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
            Estado:
          </label>
          <select
            value={estado}
            onChange={(e) => {
              setPage(1);
              setEstado(e.target.value);
            }}
          >
            <option value="">Todos</option>
            <option value="pendiente">Pendiente</option>
            <option value="confirmado">Confirmado</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>

        {meta && (
          <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
            Total: {meta.count} · Página {meta.page} de {meta.pages}
          </span>
        )}
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: "1rem" }}>
          {error}
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Cancha</th>
              <th>Jugador</th>
              <th>Inicio</th>
              <th>Total / IVA</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan={7}>Cargando...</td>
              </tr>
            ) : reservas.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ color: "var(--text-secondary)" }}>
                  Sin resultados para el filtro seleccionado.
                </td>
              </tr>
            ) : (
              reservas.map((r) => (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  <td>{r.cancha.nombre}</td>
                  <td>{r.jugador.nombre}</td>
                  <td>{new Date(r.inicio_at).toLocaleString("es-AR")}</td>
                  <td>
                    $ {r.monto_total.toLocaleString("es-AR")}
                    <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                      IVA: $ {r.iva.toLocaleString("es-AR")}
                    </div>
                  </td>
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
                  <td>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      {user?.rol === "admin" && r.estado === "pendiente" && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => confirmar(r.id)}
                        >
                          Confirmar
                        </button>
                      )}
                      {r.estado !== "cancelado" && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => cancelar(r.id)}
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {meta && meta.pages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "0.5rem",
            marginTop: "1rem",
          }}
        >
          <button
            className="btn btn-secondary btn-sm"
            disabled={!meta.prev}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Anterior
          </button>
          <button
            className="btn btn-secondary btn-sm"
            disabled={!meta.next}
            onClick={() => setPage((p) => p + 1)}
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}