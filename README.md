<div align="center">

# 🏨 Hotel Paraíso — Sistema Integral de Gestión Hotelera y Portal de Huéspedes

**Plataforma web full-stack de hospitalidad con arquitectura desacoplada: portal editorial móvil-first para huéspedes, consola operativa RBAC de 4 roles, analítica financiera ejecutiva, correos transaccionales PDF por SMTP y asistente virtual con Spring AI (Google Gemini / Ollama).**

[![Java](https://img.shields.io/badge/Java-21%20LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://adoptium.net/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.1-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0%20%2B%20Flyway-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Spring AI](https://img.shields.io/badge/Spring%20AI-Gemini%20%2F%20Ollama-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://spring.io/projects/spring-ai)
[![Docker](https://img.shields.io/badge/Docker-Multi--Stage-2496ED?style=for-the-badge&logo=docker&logoColor=white)](Dockerfile)
[![CI](https://img.shields.io/github/actions/workflow/status/monroyyy/Proyecto_Hotel/ci.yml?branch=main&style=for-the-badge&label=CI%20Tests)](https://github.com/monroyyy/Proyecto_Hotel/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

[🌐 Demo en Vivo](https://proyecto-hotel-two.vercel.app/portal-huesped) • [🏗️ Arquitectura](#-arquitectura-del-sistema) • [📸 Capturas](#-capturas-del-sistema) • [🔐 Roles y Seguridad](#-roles-de-usuario-y-seguridad) • [🚀 Instalación y Docker](#-instalación-y-ejecución)

</div>

---

> [!NOTE]
> **Aviso académico y de contenido multimedia:** **"Hotel Paraíso"** es una marca ficticia desarrollada con fines académicos y de portafolio de ingeniería de software. Las fotografías de habitaciones y propiedades fueron generadas mediante Inteligencia Artificial.

---

## 📌 Descripción del Proyecto

**Hotel Paraíso** resuelve de extremo a extremo la operación de una cadena hotelera multi-sede (**5 propiedades activas en México** — Cancún, Ciudad de México, Atlacomulco, Guadalajara y Acapulco — con **26 habitaciones** y datos históricos **2020–2026**).

El sistema implementa una **experiencia visual dual** mediante tokens CSS dedicados:
- **Superficie Brand (Portal de Huéspedes):** diseño editorial cálido (*arena & terracota*, tipografía `Fraunces` + `Plus Jakarta Sans`), optimizado para escritorio y móvil (`390×844`), con acordeón interactivo de destinos, filtros en tiempo real, reservaciones con pase de abordar y comprobante descargable.
- **Superficie Product (Consola de Staff):** interfaz densa y sobria para **Gerencia General**, **Administración TI** y **Recepción**, con control estricto de acceso (RBAC), panel **Finanzas** (ADR, RevPAR, ocupación, exportación PDF/CSV), gestión de inventario y **Consultas Rápidas**.
- **Asistente de Recepción IA (Spring AI):** soporta **Google Gemini** en producción y **Ollama** en local, combinado con enrutadores determinísticos contra MySQL para responder disponibilidad por fechas, tarifas, políticas de cancelación, pre-reservas guiadas y gráficas ejecutivas sin alucinaciones.

> **Autoría:** Desarrollado por **Jorge Monroy Peña** — Ingeniería en Computación (**Universidad Autónoma del Estado de México — Centro Universitario UAEM Atlacomulco**).

---

## 🎬 Recorrido del Sistema

<div align="center">
  <img src="docs/assets/demo_hotel_paraiso.gif" alt="Recorrido interactivo de Hotel Paraíso" width="860"/>
</div>

> 🌐 **Pruébalo en vivo:** [https://proyecto-hotel-two.vercel.app/portal-huesped](https://proyecto-hotel-two.vercel.app/portal-huesped)

---

## 📸 Capturas del Sistema

### 1. Acceso y Portal de Huéspedes (Superficie Editorial)
| Inicio de Sesión (`/login`) | Explorar Hoteles y Destinos (`/portal-huesped`) |
| :---: | :---: |
| ![Inicio de Sesión](docs/assets/login_screen.png) | ![Portal Huéspedes Desktop](docs/assets/portal_huesped_desktop.png) |

| Catálogo y Filtros en Tiempo Real | Mis Reservaciones · Pase de Abordar (`/mis-reservas`) |
| :---: | :---: |
| ![Catálogo de Habitaciones](docs/assets/catalogo_habitaciones.png) | ![Mis Reservaciones](docs/assets/mis_reservaciones.png) |

| Guía y Políticas (`/experiencias`) | Experiencia Móvil Nativa (`390×844`) |
| :---: | :---: |
| ![Guía y Políticas](docs/assets/guia_politicas.png) | <img src="docs/assets/portal_huesped_mobile.png" alt="Portal Móvil 390px" width="240"/> |

### 2. Asistente de Recepción IA (Spring AI · Gemini / Ollama)
<div align="center">
  <img src="docs/assets/asistente_ia_chat.png" alt="Asistente de Recepción IA Expandido" width="820"/>
</div>

### 3. Consola de Gestión Hotelera (Gerencia, Administración y Recepción)
| Panel Financiero · Gerencia (`/dashboard`) | Consola de Reservaciones (`/reservas`) |
| :---: | :---: |
| ![Panel Finanzas Gerente](docs/assets/panel_gerente_finanzas.png) | ![Consola de Reservaciones](docs/assets/consola_reservas.png) |

| Informes y Auditoría Contable (`/informes`) | Consultas Rápidas (`/consultas`) |
| :---: | :---: |
| ![Informes y Auditoría](docs/assets/panel_informes.png) | ![Consultas Rápidas](docs/assets/consultas_rapidas.png) |

---

## 🏗️ Arquitectura del Sistema

```mermaid
flowchart LR
    U["Usuario (PC / Móvil)"] --> FE["Frontend SPA\nReact 19 + Vite 8\n(Vercel)"]
    FE -->|"REST JSON + JWT\n(/api/*)"| BE["Backend API\nSpring Boot 4.1.1 / Java 21\n(Docker)"]
    BE -->|"Spring Data JPA\nFlyway V1–V15"| DB[("MySQL 8.0\n5 sedes · 26 habs\nHistórico 2020–2026")]
    BE -->|"Spring AI 2.0.1\nFunction Calling + Routers"| AI["Google Gemini (Nube)\nOllama Llama 3.1 (Local)"]
    BE -->|"SMTP TLS 587\nAsync Mail Executor"| MAIL["Gmail SMTP\nVerificación · PDF · Alertas"]
```

### Stack Tecnológico

| Capa | Tecnologías clave |
| --- | --- |
| **Backend** | Java 21 LTS, Spring Boot `4.1.1`, Spring Security 6 (JWT stateless + revocación SHA-256 + Rate Limiter), Spring Data JPA / Hibernate, Flyway (`V1`–`V14` + seeders idempotentes), OpenPDF, JavaMail SMTP. |
| **Inteligencia Artificial** | Spring AI `2.0.1` (`google-genai` + `ollama`), memoria conversacional JDBC, herramientas SQL y enrutadores determinísticos anti-alucinación. |
| **Frontend** | React `19.2`, Vite `8.3`, Lucide React, Marked, CSS Design Tokens (superficie Brand y Product), Oxlint. |
| **Pruebas y DevOps** | **74 pruebas automatizadas** (JUnit 5, Mockito, Testcontainers MySQL 8), `Dockerfile` multi-etapa (`eclipse-temurin:21-jre-alpine`), `frontend/vercel.json`, GitHub Actions CI. |

---

## 🔐 Roles de Usuario y Seguridad

El backend valida cada operación con **Defensa en Profundidad** (`@PreAuthorize` + `SecurityFilterChain`) y el frontend aplica guardianes de ruta por rol:

| Rol | Correo de prueba | Contraseña | Alcance y permisos |
| --- | --- | --- | --- |
| **GERENTE** | `gerente@hotelparaiso.com` | `Gerente1234!` | Acceso completo a **Finanzas**, **Informes** (PDF/CSV), **Usuarios**, **Reservaciones**, **Habitaciones**, **Hoteles**, **Categorías**, **Consultas Rápidas** y gráficas en el Asistente IA. |
| **ADMINISTRADOR** | `admin@hotelparaiso.com` | `Admin1234!` | Gestión técnica de inventario (**Reservaciones**, **Habitaciones**, **Hoteles**, **Categorías**, **Consultas Rápidas** no monetarias). Sin acceso a Finanzas, Informes ni Usuarios. |
| **RECEPCIONISTA** | `recepcion@hotelparaiso.com` | `Recep1234!` | Operación de mostrador (**Reservaciones**, **Habitaciones**): confirmación de anticipo (50%), Check-in, Check-out, No-Show y mantenimiento. |
| **HUÉSPED** | `huesped@hotelparaiso.com` | `Huesped1234!` | Portal comercial (`/portal-huesped`, `/mis-reservas`, `/experiencias`, `/mi-perfil`): exploración, cotización, pre-reservas (24 h), reprogramación y cancelación con reembolso escalonado. |

### Reglas de Negocio y Seguridad Destacadas
- **Ciclo seguro de reservación:** los huéspedes solo crean `Pre-reserva` (vigencia temporal); únicamente staff autorizado confirma el anticipo del 50%.
- **Política de reembolsos auditada:** `> 72 h` → **100%**, `48–72 h` → **50%**, `< 48 h` → **0%**; exige captura de CLABE (18 dígitos), banco y titular cuando aplica devolución.
- **Seguridad activa:** contraseñas con **BCrypt**, revocación de JWT en logout (`TokenBlacklistService` con hash SHA-256 en MySQL), rate limiting en recuperación de contraseña, aviso automático por correo al cambiar contraseña y cabeceras CSP estrictas.

---

## 📁 Estructura del Repositorio

```text
Proyecto_Hotel/
├── Dockerfile                      # Build multi-etapa (Maven + Temurin 21 JRE Alpine)
├── .dockerignore
├── .env.example                    # Plantilla de variables de entorno (sin secretos)
├── pom.xml                         # Dependencias Spring Boot 4.1.1 + Spring AI 2.0.1
├── LICENSE                         # Licencia MIT
├── README.md                       # Documentación principal
├── .github/workflows/ci.yml        # CI automatizado (Maven Tests + Vite Lint/Build)
├── src/
│   ├── main/
│   │   ├── java/com/ico/hotel/     # Controladores, servicios, repositorios, seguridad, IA y seeders
│   │   └── resources/
│   │       ├── application.properties
│   │       └── db/migration/       # Migraciones Flyway V1–V15 + R__seed_catalogo_inicial.sql
│   └── test/java/com/ico/hotel/    # Suite de 74 pruebas (JUnit 5 + Testcontainers MySQL 8)
├── frontend/
│   ├── vercel.json                 # Configuración SPA para despliegue en Vercel
│   ├── package.json                # React 19 + Vite 8 + Oxlint
│   └── src/                        # Páginas, layouts, componentes, API y tokens CSS
└── docs/
    ├── DESIGN.md                   # Guía completa del sistema de diseño dual
    ├── assets/                     # Capturas del sistema para documentación
    ├── postman/                    # Colección Postman de autenticación
    └── *.md / *.txt                # Análisis, reglas de negocio y guías de pruebas
```

---

## 🚀 Instalación y Ejecución

### Prerrequisitos
- **Java 21 LTS**, **Node.js 20+**, **MySQL 8.0+** (o **Docker Desktop**).

### 1. Configurar variables de entorno
Copia `.env.example` a `.env` y completa tus credenciales locales (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `GEMINI_API_KEY`, `MAIL_USERNAME`, `MAIL_PASSWORD`).

### 2. Ejecutar el Backend (Spring Boot + Flyway)
```bash
# Windows
.\mvnw.cmd spring-boot:run

# Linux / macOS
./mvnw spring-boot:run
```
Al arrancar, **Flyway** aplica automáticamente `V1`–`V14` y los seeders crean las 5 sedes, 26 habitaciones, 4 cuentas de prueba y el histórico 2020–2026. Endpoint de salud: `GET http://localhost:8080/api/health`.

### 3. Ejecutar el Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Disponible en `http://localhost:5173`.

### 4. Ejecutar con Docker (imagen de producción)
```bash
docker build -t hotel-paraiso-backend .
docker run --rm -p 8080:8080 --env-file .env hotel-paraiso-backend
```

### 5. Ejecutar Pruebas Automatizadas (74 tests)
```bash
# Suite completa aislada con Testcontainers MySQL 8
.\mvnw.cmd test "-DargLine=-Duser.timezone=UTC"

# Lint y build de producción del frontend
cd frontend && npm run lint && npm run build
```

---

## 📄 Licencia

Distribuido bajo licencia **MIT**. Consulta [LICENSE](LICENSE) para más detalles.
