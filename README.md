# Padel Booking Web (`padel-booking-web`)

Capturas de Pantalla del proyecto: 

<img width="1891" height="932" alt="Captura de pantalla de 2026-12-17 14-17-08" src="https://github.com/user-attachments/assets/2d86f2b0-cb20-4c13-8484-d926c6f660d8" />


<img width="1919" height="801" alt="1" src="https://github.com/user-attachments/assets/656242d4-84e7-46d5-83ad-f9144cc44b56" />

<img width="1909" height="824" alt="22" src="https://github.com/user-attachments/assets/44612d3a-cbb9-4622-a439-9d8e772e882f" />


<img width="1893" height="463" alt="3" src="https://github.com/user-attachments/assets/be3b79da-ab57-49aa-a611-68e710ec3c35" />




<img width="1906" height="928" alt="Captura de pantalla de 2026-12-17 14-15-48" src="https://github.com/user-attachments/assets/ef7f79bd-c446-4aae-9d47-879b93d4d468" />

<img width="1919" height="883" alt="Captura de pantalla de 2026-12-17 14-16-10" src="https://github.com/user-attachments/assets/56c4e9e5-0bef-4e94-90c7-0b77b7a5f569" />

<img width="1919" height="889" alt="Captura de pantalla de 2026-12-17 14-21-17" src="https://github.com/user-attachments/assets/23e0e916-27d2-4793-adfe-73ae445d23ee" />

<img width="1910" height="619" alt="Captura de pantalla de 2026-12-17 14-34-26" src="https://github.com/user-attachments/assets/1a6cd79e-0321-4fd3-b022-fdd230358717" />












Interfaz web desarrollada en **React + TypeScript + Vite** para la gestión integral de reservas y turnos de canchas de pádel, conectada a la API RESTful **`padel-booking-api`** (Ruby on Rails 6.1 + PostgreSQL).

---

## Stack Tecnológico

* **Core:** React 18, TypeScript, Vite 5
* **Estilos:** CSS modular puro (`src/styles/dashboard.css`) con variables CSS (`:root`), tipografías Google Fonts (`Anton` para display / `Inter` para cuerpo), layout de ancho completo y diseño oscuro con tarjetas de alto contraste.
* **Comunicación HTTP:** `fetch` nativo encapsulado en `src/services/apiClient.ts` (autenticación JWT `Bearer`, cabecera `Idempotency-Key` y descarga de reportes `CSV`/`PDF`).
* **Orquestación local:** `Makefile` (inicia PostgreSQL en Docker, espera `/health` de la API Rails y levanta Vite en `5173`).

---

## Funcionalidades Principales

* **Autenticación y Roles (`AuthContext`):** Login en pantalla dividida (`LoginPage.tsx`), registro de jugadores, persistencia de token JWT y accesos diferenciados (`jugador` / `admin`).
* **Dashboard con Hero y Galería (`DashboardPage.tsx`):** Hero a pantalla completa con imagen de fondo, métricas del club, tarjeta destacada, galería de 4 fotografías distintas del complejo, KPIs en tiempo real y tabla de últimas reservas.
* **Canchas y Disponibilidad Horaria (`CanchasDisponibilidadPage.tsx`):** Banner visual dinámico según si la cancha es techada o exterior, selector de fecha y duración (`1` a `3` horas), grilla interactiva de bloques libres/ocupados y reserva idempotente (`crypto.randomUUID()`).
* **Gestión de Reservas (`ReservasPage.tsx`):** Listado paginado conectado a `meta` de `Pagy`, filtros por estado (`pendiente`, `confirmado`, `cancelado`) y acciones según rol.
* **Administración de Canchas (`AdminCanchasPage.tsx`):** Alta, baja lógica y reactivación de canchas (exclusivo `admin`).
* **Reportes Financieros (`ReportesPage.tsx`):** Cierre mensual por período (`anio`, `mes`) con desglose por cancha, discriminación de neto/IVA 21% y exportación directa en **CSV** y **PDF** (exclusivo `admin`).
* **Footer (`Footer.tsx`):** Pie de página minimalista integrado en el Dashboard.

---

## Estructura del Proyecto

```text
padel-booking-web/
├── .env                                  # VITE_API_URL=http://localhost:3000
├── Makefile                              # Orquestación local: DB + API (/health) + Vite
├── package.json
├── public/
│   └── images/                           # Activos visuales del club (6 fotos distintas)
│       ├── cancha-indoor-hero.jpg        # Fondo del Hero y banner indoor
│       ├── jugador-accion.jpg            # Tarjeta destacada del Dashboard
│       ├── cancha-exterior-noche.jpg     # Banner exterior y galería
│       ├── complejo-aerea.jpg            # Vista aérea del complejo (galería)
│       ├── terraza-club.jpg              # Terraza y barra (galería)
│       └── equipamiento-paleta.jpg       # Paleta y pelotas (galería)
└── src/
    ├── main.tsx                          # Punto de entrada e importación de estilos
    ├── index.css                         # Reset mínimo (sin estilos plantilla de Vite)
    ├── App.tsx                           # Navegación y guarda de sesión
    ├── styles/
    │   └── dashboard.css                 # Tokens :root, navbar superior, hero, cards, tablas y responsive
    ├── types/
    │   └── api.ts                        # Contratos TypeScript de la API
    ├── services/
    │   └── apiClient.ts                  # Cliente HTTP con JWT, Idempotency-Key y Blob
    ├── context/
    │   └── AuthContext.tsx               # Estado global de sesión
    ├── components/
    │   ├── Layout.tsx                    # Barra de navegación superior, topbar con /health y rol
    │   └── Footer.tsx                    # Pie de página minimalista
    └── pages/
        ├── LoginPage.tsx                 # Login/registro en pantalla dividida y cuentas demo
        ├── DashboardPage.tsx             # Hero, tarjeta destacada, galería, KPIs y últimas reservas
        ├── CanchasDisponibilidadPage.tsx # Banner de cancha, grilla horaria y reservas idempotentes
        ├── ReservasPage.tsx              # Listado paginado Pagy, filtros y acciones
        ├── AdminCanchasPage.tsx          # Gestión de canchas (admin)
        └── ReportesPage.tsx              # Reporte financiero mensual y descarga CSV/PDF (admin)
