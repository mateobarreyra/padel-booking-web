import { useState } from "react";
import { Layout, type VistaActiva } from "./components/Layout";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AdminCanchasPage } from "./pages/AdminCanchasPage";
import { CanchasDisponibilidadPage } from "./pages/CanchasDisponibilidadPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { ReportesPage } from "./pages/ReportesPage";
import { ReservasPage } from "./pages/ReservasPage";

function AppContent() {
  const { user, loading } = useAuth();
  const [vista, setVista] = useState<VistaActiva>("dashboard");

  if (loading) {
    return (
      <div className="auth-screen">
        <div className="card">Validando sesión...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <Layout vista={vista} onCambiarVista={setVista}>
      {vista === "dashboard" && <DashboardPage onNavegar={setVista} />}
      {vista === "disponibilidad" && <CanchasDisponibilidadPage />}
      {vista === "reservas" && <ReservasPage />}
      {vista === "admin-canchas" && user.rol === "admin" && <AdminCanchasPage />}
      {vista === "reportes" && user.rol === "admin" && <ReportesPage />}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}