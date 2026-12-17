import { useEffect, useState } from "react";
import { api, ApiError } from "../services/apiClient";
import type { Cancha, DisponibilidadResponse } from "../types/api";

export function CanchasDisponibilidadPage() {
  const [canchas, setCanchas] = useState<Cancha[]>([]);
  const [canchaId, setCanchaId] = useState<number | "">("");
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const [duracion, setDuracion] = useState(1);
  const [disponibilidad, setDisponibilidad] =
    useState<DisponibilidadResponse | null>(null);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(
    null
  );
  const [reservandoSlot, setReservandoSlot] = useState<string | null>(null);

  useEffect(() => {
    api.getCanchas().then((res) => {
      const activas = res.data.filter((c) => c.activa);
      setCanchas(activas);
      if (activas.length > 0) setCanchaId(activas[0].id);
    });
  }, []);

  const cargarDisponibilidad = async (id: number, dia: string) => {
    setMensaje(null);
    try {
      const res = await api.getDisponibilidad(id, dia);
      setDisponibilidad(res.data);
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto: err instanceof ApiError ? err.message : "Error cargando grilla.",
      });
    }
  };

  useEffect(() => {
    if (canchaId && fecha) {
      cargarDisponibilidad(Number(canchaId), fecha);
    }
  }, [canchaId, fecha]);

  const reservar = async (inicioAt: string) => {
    if (!canchaId) return;
    setReservandoSlot(inicioAt);
    setMensaje(null);

    try {
      const key =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;

      const res = await api.createReserva(
        {
          cancha_id: Number(canchaId),
          inicio_at: inicioAt,
          duracion_horas: duracion,
        },
        key
      );

      setMensaje({
        tipo: "ok",
        texto: `Reserva #${res.data.id} creada ($ ${res.data.monto_total.toLocaleString(
          "es-AR"
        )}, IVA incluido: $ ${res.data.iva.toLocaleString("es-AR")}).`,
      });
      await cargarDisponibilidad(Number(canchaId), fecha);
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto:
          err instanceof ApiError
            ? err.message
            : "No se pudo completar la reserva.",
      });
    } finally {
      setReservandoSlot(null);
    }
  };

  const canchaActual = canchas.find((c) => c.id === Number(canchaId));

  return (
    <>
      <div className="card">
        <div className="grid-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
          <div className="field">
            <label>Cancha</label>
            <select
              value={canchaId}
              onChange={(e) => setCanchaId(Number(e.target.value))}
            >
              {canchas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} — $ {c.precio_hora.toLocaleString("es-AR")}/h
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Duración (horas)</label>
            <select
              value={duracion}
              onChange={(e) => setDuracion(Number(e.target.value))}
            >
              <option value={1}>1 hora</option>
              <option value={2}>2 horas</option>
              <option value={3}>3 horas</option>
            </select>
          </div>
        </div>

        {canchaActual && (
          <div className="court-banner">
            <img
              src={
                canchaActual.techada
                  ? "/images/cancha-indoor-hero.jpg"
                  : "/images/cancha-exterior-noche.jpg"
              }
              alt=""
              loading="lazy"
              decoding="async"
            />
            <div className="court-banner-body">
              <div className="court-banner-title">{canchaActual.nombre}</div>
              <div className="court-banner-badges">
                <span className="badge badge-info">{canchaActual.superficie}</span>
                <span className="badge badge-success">
                  {canchaActual.techada ? "Techada" : "Descubierta"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {mensaje && (
        <div
          className={`alert ${
            mensaje.tipo === "ok" ? "alert-success" : "alert-error"
          }`}
        >
          {mensaje.texto}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 style={{ fontSize: "1rem" }}>
            Horarios disponibles {disponibilidad ? `— ${disponibilidad.fecha}` : ""}
          </h2>
        </div>

        <div className="slots-grid">
          {disponibilidad?.slots.map((slot) => {
            const horaInicio = slot.inicio_at.slice(11, 16);
            const horaFin = slot.fin_at.slice(11, 16);
            return (
              <div
                key={slot.inicio_at}
                className={`slot-card ${slot.disponible ? "libre" : "ocupado"}`}
              >
                <div style={{ fontWeight: 700, fontSize: "1rem" }}>
                  {horaInicio} - {horaFin}
                </div>
                <span
                  className={`badge ${
                    slot.disponible ? "badge-success" : "badge-danger"
                  }`}
                >
                  {slot.disponible ? "Libre" : "Ocupado"}
                </span>
                <button
                  className="btn btn-primary btn-sm"
                  disabled={!slot.disponible || reservandoSlot === slot.inicio_at}
                  onClick={() => reservar(slot.inicio_at)}
                >
                  {reservandoSlot === slot.inicio_at
                    ? "Reservando..."
                    : "Reservar"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
