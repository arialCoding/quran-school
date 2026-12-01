# Quran School Management System
# Frontend Architecture & Backend Integration Guidelines

**Project:** Quran School Management Desktop Application  
**Institution:** ENSIA — Software Engineering Module  
**Academic Year:** 2026/2027  
**Frontend Stack:** React + JavaScript + Zustand  
**Backend Stack:** Express.js + SQLite  
**Architecture:** Host–Client, LAN-based

---

## 1. Purpose

The frontend and backend are being developed in separate repositories.

The frontend team will initially work with mock data while the backend team independently develops the API.

The objective is to structure the frontend so that integrating the real backend later requires minimal changes.

**Core principle: UI components must never depend directly on mock data or API implementation details.**

All data access must go through feature-specific Zustand stores.

**The UI must communicate only with Zustand stores.** Each feature's store is responsible for reading and writing mock data during frontend development and, later, making the corresponding API requests to the backend. When the backend becomes available, the data-access implementation inside the stores is changed; UI components should not need to change.

---

## 2. Recommended Frontend Architecture

Use a feature-based structure, with one Zustand store per feature and a shared API client for backend communication.

```text
src/
│
├── components/
│   ├── common/
│   ├── layout/
│   └── ui/
│
├── pages/
│   ├── Dashboard/
│   ├── Students/
│   ├── Teachers/
│   ├── Groups/
│   ├── Attendance/
│   ├── Memorization/
│   ├── Payments/
│   └── Reports/
│
├── stores/
│   ├── studentStore.js
│   ├── teacherStore.js
│   ├── groupStore.js
│   ├── attendanceStore.js
│   ├── memorizationStore.js
│   ├── paymentStore.js
│   ├── reportStore.js
│   └── authStore.js
│
├── services/
│   └── api/
│       ├── client.js
│       └── config.js
│
├── mocks/
│   ├── students.js
│   ├── teachers.js
│   ├── groups.js
│   ├── attendance.js
│   └── ...
│
├── hooks/
│   └── (other reusable, non-data hooks)
│
├── utils/
│   ├── formatters.js
│   └── constants.js
│
├── App.jsx
└── main.jsx
```

This is a suggested structure, not a requirement to create every file immediately. Install Zustand with `npm install zustand`.

## 3. Data Flow

Every feature should follow this flow:

```text
       React Page / Component
                |
                | reads state / calls actions
                v
       Feature Zustand Store
                |
        +-------+-------+
        |               |
        v               v
    Mock Data        API Client
    (initially)      (later)
                        |
                        v
                  Express Backend
```

The Zustand store is the boundary between the UI and the data source. It owns the feature's state (such as records, loading status, and errors) and exposes actions for all data operations.

The UI must never import mock datasets, call the API client, or communicate directly with a service/data provider. It reads state from the relevant store and invokes that store's actions. The store decides whether an operation uses mock data or the backend.

This keeps the UI independent of the data source: switching to the backend should require changes only in the stores (and shared API configuration/client where necessary), not in pages or components.

## 4. Zustand Stores (Most Important Rule)

Use Zustand for frontend state management. Each feature must have its own Zustand store, and that store is responsible for communicating with the current data source.

Install Zustand:

```bash
npm install zustand
```

For example, `stores/studentStore.js`:

```javascript
import { create } from "zustand";
import { mockStudents } from "../mocks/students";

export const useStudentStore = create((set) => ({
  students: [],
  loading: false,
  error: null,

  fetchStudents: async () => {
    set({ loading: true, error: null });

    try {
      // Temporary mock-data implementation.
      // Replace this operation with an API request when the backend is ready.
      set({ students: [...mockStudents] });
    } catch (error) {
      set({ error: error.message || "Failed to load students" });
    } finally {
      set({ loading: false });
    }
  },

  createStudent: async (studentData) => {
    const newStudent = { id: Date.now(), ...studentData };

    // Temporary mock-data implementation.
    mockStudents.push(newStudent);
    set((state) => ({ students: [...state.students, newStudent] }));

    return newStudent;
  },

  updateStudent: async (id, studentData) => {
    const updatedStudent = { id: Number(id), ...studentData };

    // Temporary mock-data implementation.
    set((state) => ({
      students: state.students.map((student) =>
        student.id === Number(id) ? { ...student, ...updatedStudent } : student
      ),
    }));

    return updatedStudent;
  },

  archiveStudent: async (id) => {
    // Temporary mock-data implementation.
    set((state) => ({
      students: state.students.map((student) =>
        student.id === Number(id)
          ? { ...student, isArchived: true }
          : student
      ),
    }));

    return { success: true, id };
  },
}));
```

When the backend is ready, replace the mock-data operations inside the store actions with calls to the shared API client. For example:

```javascript
import { create } from "zustand";
import { api } from "../services/api/client";

export const useStudentStore = create((set) => ({
  students: [],
  loading: false,
  error: null,

  fetchStudents: async (params = {}) => {
    set({ loading: true, error: null });

    try {
      const response = await api.get("/students", { params });
      set({ students: response.data.data });
    } catch (error) {
      set({ error: error.message || "Failed to load students" });
    } finally {
      set({ loading: false });
    }
  },

  createStudent: async (studentData) => {
    const response = await api.post("/students", studentData);
    const newStudent = response.data.data;
    set((state) => ({ students: [...state.students, newStudent] }));
    return newStudent;
  },

  updateStudent: async (id, studentData) => {
    const response = await api.patch(`/students/${id}`, studentData);
    const updatedStudent = response.data.data;
    set((state) => ({
      students: state.students.map((student) =>
        student.id === Number(id) ? updatedStudent : student
      ),
    }));
    return updatedStudent;
  },

  archiveStudent: async (id) => {
    await api.patch(`/students/${id}/archive`);
    set((state) => ({
      students: state.students.map((student) =>
        student.id === Number(id)
          ? { ...student, isArchived: true }
          : student
      ),
    }));
    return { success: true, id };
  },
}));
```

The examples show the two implementations for clarity. In the actual project, keep the store's public state and action names stable while changing only how those actions obtain or persist data.

**The UI must only interact with Zustand stores.** Do not create a second data-access path through components, pages, or custom data-fetching hooks. The store for each feature is the single place responsible for communicating with mock data now and the backend later.

## 5. API Client

Create one centralized HTTP client. It is used by Zustand stores when the application is connected to the real backend; UI components must never use it directly.

For example, using Axios:

```bash
npm install axios
```

`services/api/client.js`:

```javascript
import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:3000/api/v1",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});
```

This client will eventually handle:

- Base URL configuration.
- Authentication tokens.
- Request headers.
- Error handling.
- Session expiration.
- Common HTTP configuration.

Do not create separate Axios instances for every feature.

The host address should eventually be configurable because teacher computers connect to the host over the local network.

---

## 6. Mock Data Guidelines

Mock data must resemble the actual backend data structure.

For example, `mocks/students.js`:

```javascript
export const mockStudents = [
  {
    id: 1,
    firstName: "Ahmed",
    lastName: "Benali",
    dateOfBirth: "2012-05-15",
    guardianPhone: "0550123456",
    schoolLevel: "Middle School",
    initialMemorization: "Surah Al-Baqarah",
    isArchived: false,
  },
  {
    id: 2,
    firstName: "Youssef",
    lastName: "Kaci",
    dateOfBirth: "2010-08-20",
    guardianPhone: "0660123456",
    schoolLevel: "Primary School",
    initialMemorization: "Juz Amma",
    isArchived: false,
  },
];
```

Rules:

1. Use realistic data.
2. Keep property names consistent across the application.
3. Use the same IDs and relationships across related mock datasets.
4. Use ISO date strings (`YYYY-MM-DD`).
5. Do not use different data structures for the same entity in different components.
6. Mock all required operations, not just data retrieval.
7. Simulate loading and error states where useful.

Avoid putting mock arrays directly inside React components.

---

## 7. Using Zustand in React Components

Components should read state and invoke actions directly from the relevant Zustand store. Do not add custom data-fetching hooks that create a separate state layer around the stores.

Example:

```jsx
import { useEffect } from "react";
import { useStudentStore } from "../stores/studentStore";

function StudentsPage() {
  const students = useStudentStore((state) => state.students);
  const loading = useStudentStore((state) => state.loading);
  const error = useStudentStore((state) => state.error);
  const fetchStudents = useStudentStore((state) => state.fetchStudents);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Something went wrong.</p>;

  return (
    <div>
      {students.map((student) => (
        <div key={student.id}>
          {student.firstName} {student.lastName}
        </div>
      ))}
    </div>
  );
}
```

For mutations, call the corresponding store action (for example, `createStudent`, `updateStudent`, or `archiveStudent`) from the component's event handler.

The component does not know whether the store uses mock data or the backend. Keep the store's public state shape and action names stable so the UI remains unchanged during backend integration.

## 8. API Contract Consistency

Frontend and backend developers must agree on data structures before implementing each feature.

The following conventions should be respected.

| Item | Convention |
|---|---|
| Student IDs | Number |
| Teacher IDs | Number |
| Group IDs | Number |
| Dates | ISO strings |
| Booleans | true / false |
| Roles | ADMIN / TEACHER |
| Memorization types | NEW / REVISION |
| Attendance | PRESENT / ABSENT / LATE / EXCUSED |
| Enrollment status | ACTIVE / COMPLETED |

Example student object:

```json
{
  "id": 1,
  "firstName": "Ahmed",
  "lastName": "Benali",
  "dateOfBirth": "2012-05-15",
  "guardianPhone": "0550123456",
  "schoolLevel": "Middle School",
  "initialMemorization": "Juz Amma",
  "isArchived": false
}
```

**Important:** The frontend should follow the agreed API contract rather than inventing different property names for convenience.

When the backend API differs from the frontend's preferred structure, transformations should happen inside the service layer, not inside UI components.

---

## 9. Authentication

For the initial frontend development, create a mock authentication service.

It should simulate:

- Administrator login.
- Teacher login.
- Current authenticated user.
- Logout.
- Role-based navigation.

The application should support two roles:

**ADMIN**
- Access to all school management features.

**TEACHER**
- Access only to assigned groups and their students.
- Memorization and attendance management.
- No payment management.

Important: Hiding navigation items is only a UI convenience. Actual permissions must be enforced by the backend.

When integrating the backend, replace the mock authentication service with real login/session requests.

---

## 10. Switching from Mock Data to the Backend

The integration boundary is each feature's Zustand store. During frontend development, store actions use mock datasets. Once the backend is ready, modify those actions to call the shared API client instead.

For example, a store action changes from:

```javascript
fetchStudents: async () => {
  set({ loading: true, error: null });

  try {
    set({ students: [...mockStudents] });
  } catch (error) {
    set({ error: error.message });
  } finally {
    set({ loading: false });
  }
},
```

to:

```javascript
fetchStudents: async () => {
  set({ loading: true, error: null });

  try {
    const response = await api.get("/students");
    set({ students: response.data.data });
  } catch (error) {
    set({ error: error.message });
  } finally {
    set({ loading: false });
  }
},
```

Apply the same approach to create, update, archive, and other feature operations. Keep the store's exported hook, state properties, and action names unchanged.

The API client and its configuration remain centralized under `services/api/`. Only stores should import and use that client. If the backend response shape differs from the frontend's agreed data model, transform it inside the store (or a helper used exclusively by the store), never in UI components.

**Backend integration should be a store-layer change, not a UI rewrite.** Pages and components continue selecting state and calling the same Zustand actions.

## 11. Development Rules

Every frontend developer must follow these rules:

1. Never import mock data directly into pages or components.
2. Never write API requests directly inside UI components.
3. Use Zustand for frontend state management.
4. Create a dedicated Zustand store for each feature/service.
5. Each store must own its feature's state and all data-access actions, including communication with mock data during development and the backend after integration.
6. UI components must read state from and call actions on Zustand stores only.
7. Keep each store's public state shape and action names stable when switching data sources.
8. Keep mock data consistent with the agreed API contract.
9. Handle loading, empty, success, and error states in the store/UI as appropriate.
10. Keep authentication state centralized in an authentication store.
11. Never rely on frontend role checks for actual security.
12. Use reusable components for common UI elements.
13. Do not introduce unnecessary dependencies or abstractions.

## 12. Definition of Done

A frontend feature is ready for backend integration when:

- Its UI is implemented.
- It uses a dedicated Zustand store.
- All feature state and data operations are handled by that store.
- The UI reads from and calls actions on the store only.
- The UI does not directly access mock datasets or make API requests.
- Mock data follows the agreed data structures.
- CRUD operations are simulated by store actions where applicable.
- Loading and error states are handled.
- Role-based UI behavior is implemented.
- Store state properties and actions are documented.
- The API endpoints and expected request/response structures are identified.

# Final Principle

**Build the frontend as if the backend already exists.**

Use Zustand as the frontend state-management layer. Every feature/service must have its own Zustand store, and that store is responsible for communicating with the current data source: mock data during frontend development and the real backend after integration.

React components and pages must communicate only with Zustand stores. They must not import mock data, call service/data-access modules, or make HTTP requests directly.

The stores should expose stable state properties and actions regardless of the underlying data source. When backend development is finished, integration should require changing the data-access logic inside the stores (and shared API client/configuration where necessary)—not changing the UI.