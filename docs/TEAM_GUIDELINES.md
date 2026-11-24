# Team Collaboration Guidelines

This document defines how developers collaborate, maintain clean boundaries between modules, and integrate their work without conflicts.

---

## 1. File Extension & Language Rules

- **React Components:** Always use `.jsx` (PascalCase filenames, e.g., `Teachers.jsx`, `StatCard.jsx`).
- **Standard JavaScript:** Always use `.js` for hooks, utilities, constants, services, and mock data (camelCase filenames, e.g., `mockData.js`, `formatters.js`).
- **No TypeScript:** Strictly do **not** create `.ts` or `.tsx` files anywhere in the project.

---

## 2. Working Independently on Assigned Modules

To prevent merge conflicts and unintended side effects:

1. **Stay Within Your Page Directory:**
   Each developer should primarily create and edit files inside their assigned `src/pages/<ModuleName>/` folder.
2. **Module-Specific Subcomponents:**
   If a component is only used by a single page module (for example, a payment filter bar only used in `Payments`), keep it inside `src/pages/Payments/` until another module needs it.
3. **No Cross-Page Imports:**
   A page module inside `src/pages/ModuleA/` must **never** import files from `src/pages/ModuleB/`. If two pages need the same component, utility, or constant, move it to `src/components/common/`, `src/utils/`, or `src/constants/` in coordination with the Team Lead.

---

## 3. Shared Code & Team Lead Coordination

| Area | Path | Ownership & Rule |
| :--- | :--- | :--- |
| **Layout Shell** | `src/components/layout/` | Maintained by the **Team Lead**. Do not modify `Sidebar.jsx`, `Header.jsx`, `MainLayout.jsx`, or `PageBanner.jsx` without approval. |
| **Routing** | `src/routes/AppRoutes.jsx` | Maintained by the **Team Lead**. Developers export their main page component and the Team Lead wires it into `AppRoutes.jsx`. |
| **Shared Components** | `src/components/common/` | Changes to shared primitives (`Button.jsx`, `Table.jsx`, `Card.jsx`, `Modal.jsx`, etc.) must remain backward-compatible and be reviewed by the Team Lead. |
| **Mock Data** | `src/data/mockData.js` | Add module-specific mock data under clearly named exported keys (e.g., `mockStudents`, `mockTeachers`, `mockPayments`). |
| **Dependencies** | `package.json` | Do not install new npm packages without prior approval from the Team Lead. |

---

## 4. Styling & RTL Conventions

- The application uses an **Arabic Right-to-Left (`dir="rtl"`)** layout configured in `index.html`.
- Use **Tailwind CSS** utility classes for all styling.
- Use **Lucide React** (`lucide-react`) for icons.
- Follow the visual design references located in the `design/` folder for spacing, colors, badges, and typography.

---

## 5. Module Integration Workflow

1. **Pull Latest Base Branch:** Ensure your local branch has the latest `src/components/` and `src/data/mockData.js`.
2. **Develop in Isolation:** Build your assigned page inside `src/pages/<YourModule>/` using shared components from `src/components/common/` and mock data from `src/data/mockData.js`.
3. **Export Default Page Component:** Export a clean top-level component from your module entry file (e.g., `export default function Payments() { ... }`).
4. **Submit Pull Request:** Open a PR scoped strictly to your assigned module directory so the Team Lead can review and connect it in `src/routes/AppRoutes.jsx`.

