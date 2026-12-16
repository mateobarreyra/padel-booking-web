import { useEffect, useState, type FormEvent } from "react";
import { api, ApiError } from "../services/apiClient";
import type { Cancha } from "../types/api";

export function AdminCanchasPage() {
  const [canchas, setCanchas] = useState<Cancha[]>([]);
  const [nombre, setNombre] = useState("");
  const [superficie, setSuperficie] = useState<Cancha["superficie"]>(
    "cesped_sintetico"
  );
  const [techada, setTechada] = useState(true);
  const [precioHora, setPrecioHora] = useState("24000");
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(
    null
  );

  const cargar = async () => {
    const res = await api.getCanchas();
    setCanchas(res.data);
  };

  useEffect(() => {
    cargar();
  }, []);

  const crearCancha = async (e: FormEvent) => {
    e.preventDefault();
    setMensaje(null);
    try {
      await api.createCancha({
        nombre,
        superficie,
        techada,
        precio_hora: Number(precioHora),
        activa: true,
      });
      setNombre("");
      setMensaje({ tipo: "ok", texto: "Cancha creada correctamente." });
      await cargar();
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto: err instanceof ApiError ? err.message : "Error creando cancha.",
      });
    }
  };

  const darDeBaja = async (id: number) => {
    setMensaje(null);
    try {
      await api.deleteCancha(id);
      setMensaje({ tipo: "ok", texto: "Cancha desactivada (baja lógica)." });
      await cargar();
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto: err instanceof ApiError ? err.message : "No se pudo desactivar.",
      });
    }
  };

  const reactivar = async (id: number) => {
    setMensaje(null);
    try {
      await api.updateCancha(id, { activa: true });
      setMensaje({ tipo: "ok", texto: "Cancha reactivada." });
      await cargar();
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto: err instanceof ApiError ? err.message : "No se pudo reactivar.",
      });
    }
  };

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <h2 style={{ fontSize: "1rem" }}>Nueva cancha</h2>
        </div>

        {mensaje && (
          <div
            className={`alert ${
              mensaje.tipo === "ok" ? "alert-success" : "alert-error"
            }`}
            style={{ marginBottom: "1rem" }}
          >
            {mensaje.texto}
          </div>
        )}

        <form className="form-grid" onSubmit={crearCancha}>
          <div className="field">
            <label>Nombre</label>
            <input
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Cancha 4 - Cristal"
            />
          </div>

          <div className="field">
            <label>Superficie</label>
            <select
              value={superficie}
              onChange={(e) =>
                setSuperficie(e.target.value as Cancha["superficie"])
              }
            >
              <option value="cesped_sintetico">Césped sintético</option>
              <option value="cemento">Cemento</option>
              <option value="cristal">Cristal</option>
            </select>
          </div>

          <div className="field">
            <label>Precio por hora ($)</label>
            <input
              type="number"
              min="1"
              step="0.01"
              required
              value={precioHora}
              onChange={(e) => setPrecioHora(e.target.value)}
            />
          </div>

          <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <input
              type="checkbox"
              checked={techada}
              onChange={(e) => setTechada(e.target.checked)}
            />
            Cancha techada
          </label>

          <button type="submit" className="btn btn-primary">
            Guardar cancha
          </button>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 style={{ fontSize: "1rem" }}>Canchas registradas</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Precio/h</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {canchas.map((c) => (
                <tr key={c.id}>
                  <td>
                    {c.nombre}
                    <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                      {c.superficie} · {c.techada ? "Techada" : "Descubierta"}
                    </div>
                  </td>
                  <td>$ {c.precio_hora.toLocaleString("es-AR")}</td>
                  <td>
                    <span
                      className={`badge ${
                        c.activa ? "badge-success" : "badge-danger"
                      }`}
                    >
                      {c.activa ? "Activa" : "Inactiva"}
                    </span>
                  </td>
                  <td>
                    {c.activa ? (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => darDeBaja(c.id)}
                      >
                        Desactivar
                      </button>
                    ) : (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => reactivar(c.id)}
                      >
                        Reactivar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}