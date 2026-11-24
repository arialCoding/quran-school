# Project Structure

This document explains the directory layout and the responsibility of every folder and placeholder file in the project.

---

## Directory Tree

```text
quran-school-png/
├── design/                                  # UI reference screenshots (PNG)
│   ├── index.png                            # Dashboard screen reference
│   ├── students.png                         # Students list screen reference
│   ├── groups.png                           # Study groups (Halaqat) screen reference
│   ├── attendance.png                       # Daily attendance screen reference
│   ├── teachers.png                         # Teachers directory screen reference
│   ├── hifz.png                             # Quran memorization progress reference
│   ├── payments.png                         # Monthly payments screen reference
│   ├── reports.png                          # Printable PDF reports reference
│   └── settings.png                         # School settings screen reference
├── src/
│   ├── assets/                              # Static images, SVGs, fonts, and icons
│   ├── components/                          # Reusable UI and layout components
│   │   ├── common/                          # Generic, stateless UI primitives
│   │   │   ├── Badge.jsx
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── FilterTabs.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── ProgressBar.jsx
│   │   │   ├── SearchInput.jsx
│   │   │   └── Table.jsx
│   │   ├── layout/                          # Application shell (Team Lead managed)
│   │   │   ├── AuthLayout.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── MainLayout.jsx
│   │   │   ├── PageBanner.jsx
│   │   │   └── Sidebar.jsx
│   │   └── dashboard/                       # Dashboard-specific widgets
│   │       ├── AlertsPanel.jsx
│   │       ├── DailyAttendanceStatus.jsx
│   │       ├── QuickActions.jsx
│   │       ├── RecentStudentsList.jsx
│   │       ├── StatCard.jsx
│   │       └── WeeklyAttendanceChart.jsx
│   ├── pages/                               # Feature page modules (assigned per developer)
│   │   ├── Login/                           # Entry Welcome / Login module (before Dashboard)
│   │   │   ├── Login.jsx
│   │   │   └── Welcome.jsx
│   │   ├── Dashboard/
│   │   │   └── Dashboard.jsx
│   │   ├── Teachers/
│   │   │   └── Teachers.jsx
│   │   ├── Students/
│   │   │   ├── Students.jsx
│   │   │   ├── Groups.jsx
│   │   │   └── Attendance.jsx
│   │   ├── QuranProgress/
│   │   │   └── QuranProgress.jsx
│   │   ├── Payments/
│   │   │   └── Payments.jsx
│   │   ├── Reports/
│   │   │   └── Reports.jsx
│   │   └── Settings/
│   │       └── Settings.jsx
│   ├── routes/                              # Centralized routing configuration
│   │   └── AppRoutes.jsx
│   ├── hooks/                               # Custom reusable React hooks
│   │   ├── useDebounce.js
│   │   └── useLocalStorage.js
│   ├── services/                            # External API / Tauri IPC service layer
│   │   └── api.js
│   ├── utils/                               # Pure helper and formatting functions
│   │   ├── formatters.js
│   │   └── helpers.js
│   ├── data/                                # Static mock data for frontend development
│   │   └── mockData.js
│   ├── constants/                           # App-wide constants, route paths, nav items
│   │   ├── navigation.js
│   │   └── routes.js
│   ├── styles/                              # Global styles and Tailwind CSS entry
│   │   └── index.css
│   ├── App.jsx                              # Root React component
│   └── main.jsx                             # Application entry point
├── index.html                               # HTML entry template (RTL configured)
├── package.json                             # Dependencies and scripts
├── postcss.config.js                        # PostCSS configuration
├── tailwind.config.js                       # Tailwind CSS configuration
└── vite.config.js                           # Vite bundler & Tauri dev server configuration
```

---

## Directory Responsibilities

### 1. `src/assets/`
Stores static files such as custom SVG illustrations (e.g., mosque banner artwork, geometric patterns), logos, avatars, and local fonts.

### 2. `src/components/`
Divided into three subdirectories:
- **`common/`**: Shared, reusable UI building blocks (`Button.jsx`, `Card.jsx`, `Badge.jsx`, `Table.jsx`, `Modal.jsx`, `SearchInput.jsx`, `FilterTabs.jsx`, `ProgressBar.jsx`). Must remain domain-agnostic and accept data via props.
- **`layout/`**: Structural shell components (`MainLayout.jsx`, `Sidebar.jsx`, `Header.jsx`, `PageBanner.jsx`) that wrap all pages. Maintained by the Team Lead.
- **`dashboard/`**: Specialized visual widgets used on the main Dashboard view (`StatCard.jsx`, `WeeklyAttendanceChart.jsx`, `DailyAttendanceStatus.jsx`, `RecentStudentsList.jsx`, `QuickActions.jsx`, `AlertsPanel.jsx`).

### 3. `src/pages/`
Contains the feature page modules:
0. **`Login/`**: Entry Welcome / Login screen (`Welcome.jsx`, `Login.jsx`) displayed before entering the main Dashboard.
1. **`Dashboard/`**: Overview statistics, weekly attendance bar chart, daily attendance donut chart, quick tasks, recent students, and alerts.
2. **`Teachers/`**: Teacher cards grid and teacher management views.
3. **`Students/`**: Student directory (`Students.jsx`), study circles/groups (`Groups.jsx`), and daily attendance recording (`Attendance.jsx`).
4. **`QuranProgress/`**: Hifz (memorization) and revision progress tracking per student.
5. **`Payments/`**: Monthly fee collection summary cards and student payment status table.
6. **`Reports/`**: Printable/exportable PDF report cards for attendance, Hifz, payments, and teachers.
7. **`Settings/`**: School profile information and system preferences (language, theme, monthly fee).

### 4. `src/routes/`
- **`AppRoutes.jsx`**: Centralizes all route definitions mapping URL paths to page components inside `src/pages/`. Coordinated by the Team Lead.

### 5. `src/hooks/`
Contains custom React hooks (`.js`) shared across multiple modules, such as `useDebounce.js` and `useLocalStorage.js`.

### 6. `src/services/`
Contains data-fetching abstractions and Tauri command invocations (`api.js`). Page components should call service functions rather than coupling directly to backend implementation details.

### 7. `src/utils/`
Pure JavaScript utility functions (`formatters.js` for currency/dates/percentages, `helpers.js` for general array/string operations).

### 8. `src/data/`
- **`mockData.js`**: Centralized static dataset matching the UI designs so developers can build and test their pages independently before backend integration.

### 9. `src/constants/`
Application constants including route path strings (`routes.js`) and sidebar navigation definitions (`navigation.js`).

### 10. `src/styles/`
- **`index.css`**: Global stylesheet importing Tailwind base, components, and utilities layers.

