import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../services/apiClient";

export function LoginPage() {
  const { login, register } = useAuth();
  const [modo, setModo] = useState<"login" | "register">("login");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    try {
      if (modo === "login") {
        await login(email, password);
      } else {
        await register({
          nombre,
          email,
          password,
          password_confirmation: passwordConfirmation,
        });
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.details?.join(" · ") || err.message);
      } else {
        setError("No se pudo conectar con la API.");
      }
    } finally {
      setEnviando(false);
    }
  };

  const cargarCredencialesDemo = (rol: "admin" | "jugador") => {
    setModo("login");
    setError(null);
    if (rol === "admin") {
      setEmail("admin@padelapi.com");
      setPassword("Admin1234!");
    } else {
      setEmail("jugador@padelapi.com");
      setPassword("Jugador1234!");
    }
  };

  return (
    <div className="auth-screen">
      <aside className="auth-hero">
        <img
          src="/images/cancha-indoor-hero.jpg"
          alt=""
          width={1200}
          height={900}
          loading="eager"
          decoding="async"
        />
        <div className="badge badge-success" style={{ alignSelf: "flex-start" }}>
          Turnos online
        </div>
        <div>
          <h1 className="auth-hero-title">Padel Club</h1>
          <p className="auth-hero-text">
            Reservá con precisión, jugá al máximo nivel.
          </p>
        </div>
      </aside>

      <div className="auth-panel">
        <div className="auth-card">
        <div className="brand" style={{ borderBottom: "none", paddingBottom: "0.5rem" }}>
          <div className="brand-icon">PB</div>
          <div>
            <div className="brand-title">Padel Booking</div>
            <div className="brand-sub">Acceso al panel de gestión</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem" }}>
          <button
            type="button"
            className={`btn ${modo === "login" ? "btn-primary" : "btn-secondary"}`}
            style={{ flex: 1 }}
            onClick={() => {
              setModo("login");
              setError(null);
            }}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            className={`btn ${modo === "register" ? "btn-primary" : "btn-secondary"}`}
            style={{ flex: 1 }}
            onClick={() => {
              setModo("register");
              setError(null);
            }}
          >
            Registrarse
          </button>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        <form className="form-grid" onSubmit={handleSubmit}>
          {modo === "register" && (
            <div className="field">
              <label>Nombre completo</label>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Lucas Gómez"
              />
            </div>
          )}

          <div className="field">
            <label>Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
            />
          </div>

          <div className="field">
            <label>Contraseña</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {modo === "register" && (
            <div className="field">
              <label>Confirmar contraseña</label>
              <input
                type="password"
                required
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={enviando}>
            {enviando
              ? "Procesando..."
              : modo === "login"
              ? "Ingresar"
              : "Crear cuenta"}
          </button>
        </form>

        <div
          style={{
            marginTop: "1.25rem",
            paddingTop: "1rem",
            borderTop: "1px solid var(--border)",
          }}
        >
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--text-secondary)",
              marginBottom: "0.5rem",
            }}
          >
            Cuentas semilla (`db/seeds.rb`):
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
              onClick={() => cargarCredencialesDemo("jugador")}
            >
              Demo Jugador
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
              onClick={() => cargarCredencialesDemo("admin")}
            >
              Demo Admin
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
