import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/apiClient";
import type { Cancha, ReporteFacturacion, Reserva } from "../types/api";
import type { VistaActiva } from "../components/Layout";
import { Footer } from "../components/Footer";

const IMG = {
  hero: "/images/cancha-indoor-hero.jpg",
  accion: "/images/jugador-accion.jpg",
  noche: "/images/cancha-exterior-noche.jpg",
  aerea: "/images/complejo-aerea.jpg",
  terraza: "/images/terraza-club.jpg",
  equipo: "/images/equipamiento-paleta.jpg",
};

const METRICAS = [
  { valor: "6+", etiqueta: "Canchas" },
  { valor: "100%", etiqueta: "Blindex" },
  { valor: "+500", etiqueta: "Turnos/mes" },
];

const GALERIA = [
  { src: IMG.aerea, alt: "Vista aérea de las canchas del complejo", etiqueta: "Complejo", pos: "center" },
  { src: IMG.noche, alt: "Cancha exterior al atardecer", etiqueta: "Exterior · noche", pos: "center" },
  { src: IMG.terraza, alt: "Terraza y barra mirando las canchas", etiqueta: "Terraza y club", pos: "center" },
  { src: IMG.equipo, alt: "Paleta de pádel y pelotas junto a la red", etiqueta: "Equipamiento", pos: "center" },
];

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

  const canchasActivas = canchas.filter((c) => c.activa).length;
  const pendientes = reservas.filter((r) => r.estado === "pendiente").length;
  const confirmadas = reservas.filter((r) => r.estado === "confirmado").length;

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <h1 className="hero-title">Padel Club</h1>

        <div className="hero-media">
          <img
            src={IMG.hero}
            alt="Canchas indoor de pádel con césped violeta y estructura negra"
            width={1600}
            height={1000}
            loading="eager"
            decoding="async"
          />
        </div>

        <div className="hero-stats">
          {METRICAS.map((m) => (
            <div className="stat-tile" key={m.etiqueta}>
              <div className="stat-value">{m.valor}</div>
              <div className="stat-label">{m.etiqueta}</div>
            </div>
          ))}
        </div>

        <p className="hero-claim">
          Reservá <span className="dim">con precisión,</span> jugá al máximo nivel
        </p>

        <div className="hero-cta">
          <button className="btn-cta" onClick={() => onNavegar("disponibilidad")}>
            <span className="btn-dot" />
            Reservar turno
          </button>
        </div>
      </section>

      {/* SECCIÓN DESTACADA */}
      <section className="feature-card">
        <div className="feature-media">
          <img
            src={IMG.accion}
            alt="Jugador de pádel golpeando en una cancha violeta"
            width={800}
            height={1000}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="feature-body">
          <div className="feature-meta">
            <span>Turnos de 1 a 3 horas</span>
            <span className="badge badge-success">Disponible hoy</span>
          </div>
          <h2 className="feature-title">
            Tu partido arranca <span className="clay">acá</span>
          </h2>
          <div>
            <p className="feature-text">
              Elegí cancha, fecha y duración. Ves los horarios libres al instante
              y confirmás tu turno en un clic.
            </p>
            <div className="feature-actions" style={{ marginTop: "1.25rem" }}>
              <button
                className="btn btn-primary"
                onClick={() => onNavegar("disponibilidad")}
              >
                Elegir horario
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => onNavegar("reservas")}
              >
                Ver mis reservas
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* GALERÍA (4 fotos distintas) */}
      <section className="gallery">
        {GALERIA.map((g) => (
          <figure className="gallery-item" key={g.etiqueta}>
            <img
              src={g.src}
              alt={g.alt}
              width={600}
              height={600}
              loading="lazy"
              decoding="async"
              style={{ objectPosition: g.pos }}
            />
            <figcaption className="gallery-tag">{g.etiqueta}</figcaption>
          </figure>
        ))}
      </section>

      {/* RESUMEN */}
      <div className="section-head">
        <h2 className="section-title">Tu resumen</h2>
        <span className="section-sub">Actividad reciente del club</span>
      </div>

      {cargando ? (
        <div className="card">Cargando resumen...</div>
      ) : (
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
      )}

      <Footer />
    </>
  );
}
