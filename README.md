# Quran School Management System (`مدرسة القرآن`)

A desktop and web frontend application for managing a Quran memorization school, built with **React (JSX)**, **Vite**, **Tailwind CSS**, **Lucide React**, and **Tauri**.

---
  
## Tech Stack

- **Framework:** React 18 (JavaScript / `.jsx`)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS (RTL Arabic layout support)
- **Icons:** Lucide React (`lucide-react`)
- **Desktop Runtime:** Tauri
- **Routing:** React Router (`react-router-dom`)

---

## Getting Started 

### Prerequisites

- **Node.js** (v18+ recommended)
- **npm** (or compatible package manager)
- **Rust & Tauri Prerequisites** (only required when building or running the Tauri desktop shell)

### Installation

```bash
npm install
```

### Running the Frontend Development Server

```bash
npm run dev
```

The dev server proxies `/api` to the backend (`VITE_DEV_API_TARGET`, default
`http://localhost:3000`), so no CORS configuration or absolute backend URL is
needed. The same relative `/api/v1` URL is used in production, where the backend
serves the built frontend to the host and to every device on the LAN.

### Running with Tauri (Desktop Mode)

```bash
npm run tauri dev
```

### Building for Production

```bash
npm run build
```

---

## Documentation Overview

Please review the following documents before writing code:

1. **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)** — Detailed breakdown of all directories, files, and architectural responsibilities.
2. **[TEAM_GUIDELINES.md](./TEAM_GUIDELINES.md)** — Collaboration rules, Git workflow, naming conventions, and module integration procedures.
3. **[MODULE_ASSIGNMENTS.md](./MODULE_ASSIGNMENTS.md)** — Page module ownership, design reference mapping (`design/`), and boundaries for each developer.

---

## Key Architectural Principles

- **JavaScript Only (`.jsx` / `.js`):** Strictly no TypeScript (`.ts` / `.tsx`) files.
- **Module Independence:** Each feature module lives inside its own directory under `src/pages/`. Developers work inside their assigned module folder without creating direct dependencies on other page modules.
- **Centralized Layout & Routing:** `src/components/layout/` and `src/routes/AppRoutes.jsx` are maintained and coordinated by the Team Lead.
- **Reusable UI Primitives:** Shared UI elements live in `src/components/common/` to ensure visual consistency across all screens.

