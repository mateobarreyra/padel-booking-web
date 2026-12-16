# Padel Booking Web (`padel-booking-web`)

Interfaz web desarrollada en **React + TypeScript + Vite** para la gestión integral de reservas y turnos de canchas de pádel, conectada a la API RESTful **`padel-booking-api`** (Ruby on Rails 6.1 + PostgreSQL).

---

## Stack Tecnológico

* **Core:** React 18, TypeScript, Vite 5
* **Estilos:** CSS modular puro (`src/styles/dashboard.css`) con variables CSS (`:root`) para personalización centralizada
* **Comunicación HTTP:** `fetch` nativo encapsulado en `src/services/apiClient.ts` (JWT `Bearer`, cabecera `Idempotency-Key` y descarga de archivos `CSV`/`PDF`)
* **Entorno / Orquestación local:** `Makefile` (levanta PostgreSQL en Docker, API Rails y servidor Vite en una sola terminal)

---

## Funcionalidades Principales

* **Autenticación y Roles (`AuthContext`):** Inicio de sesión, registro de jugadores, persistencia de token JWT y acceso diferenciado según rol (`jugador` / `admin`).
* **Dashboard General:** Resumen de KPIs (canchas activas, turnos pendientes/confirmados y facturación mensual para `admin`), últimas reservas y monitoreo del estado de la API (`/health` con latencia de PostgreSQL en la barra superior).
* **Canchas y Disponibilidad Horaria:** Selección de cancha, fecha y duración (`1` a `3` horas) sobre una grilla interactiva de bloques libres y ocupados, con creación de reservas idempotentes en un clic (`Idempotency-Key` vía `crypto.randomUUID()`).
* **Gestión de Reservas con Paginación (`Pagy`):** Filtrado por estado (`pendiente`, `confirmado`, `cancelado`), paginación conectada a `meta` y transiciones según rol (`admin` confirma/cancela; `jugador` cancela sus turnos).
* **Administración de Canchas (solo `admin`):** Alta, desactivación (baja lógica) y reactivación de canchas.
* **Reportes Financieros Mensuales (solo `admin`):** Consulta de cierre por período (`anio`, `mes`) con desglose por cancha, discriminación de neto/IVA 21% y descarga directa en **CSV** y **PDF**.

---

## Estructura del Proyecto

```text
padel-booking-web/
├── .env                                  # Variable VITE_API_URL (http://localhost:3000)
├── Makefile                              # Orquestación local: DB + API + Frontend
├── package.json
└── src/
    ├── main.tsx                          # Punto de entrada e importación de estilos
    ├── App.tsx                           # Navegación entre vistas y guarda de sesión
    ├── styles/
    │   └── dashboard.css                 # Variables :root, sidebar, topbar, cards, tablas y badges
    ├── types/
    │   └── api.ts                        # Contratos TypeScript de User, Cancha, Reserva, Pagy y Reporte
    ├── services/
    │   └── apiClient.ts                  # Cliente HTTP con JWT, Idempotency-Key y descargas Blob
    ├── context/
    │   └── AuthContext.tsx               # Estado global de sesión (login, register, logout)
    ├── components/
    │   └── Layout.tsx                    # Sidebar, topbar con estado /health y rol activo
    └── pages/
        ├── LoginPage.tsx                 # Login, registro y accesos demo semilla
        ├── DashboardPage.tsx             # KPIs y últimas reservas
        ├── CanchasDisponibilidadPage.tsx # Grilla horaria interactiva y creación de turnos
        ├── ReservasPage.tsx              # Listado paginado Pagy, filtros y acciones
        ├── AdminCanchasPage.tsx          # Gestión de canchas (admin)
        └── ReportesPage.tsx              # Facturación mensual y exportación CSV/PDF (admin)