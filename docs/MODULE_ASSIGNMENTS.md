# Module Assignments & Design Mapping

This document maps each of the 7 page modules in `src/pages/` to its corresponding visual reference in `design/`, its core files, and its scope of responsibility.

---

## Core Infrastructure (Team Lead)

- **Assigned Directories:**
  - `src/components/layout/` (`MainLayout.jsx`, `Sidebar.jsx`, `Header.jsx`, `PageBanner.jsx`)
  - `src/components/common/` (`Button.jsx`, `Card.jsx`, `Badge.jsx`, `Table.jsx`, `Modal.jsx`, `SearchInput.jsx`, `FilterTabs.jsx`, `ProgressBar.jsx`)
  - `src/routes/AppRoutes.jsx`
  - `src/constants/` (`routes.js`, `navigation.js`)
  - `src/data/mockData.js`
- **Responsibilities:**
  - Maintain the RTL application shell, sidebar navigation, top search/profile bar, and reusable green hero banner (`PageBanner.jsx`).
  - Provide shared UI primitives in `src/components/common/`.
  - Integrate completed page modules into `src/routes/AppRoutes.jsx`.

---

## Page Module Breakdown

### Entry Module: Login & Welcome (First Page Before Dashboard)
- **Directory:** `src/pages/Login/`
- **Primary Files:**
  - `src/pages/Login/Welcome.jsx`
  - `src/pages/Login/Login.jsx`
- **Layout Wrapper:** `src/components/layout/AuthLayout.jsx`
- **Scope:**
  - Initial welcome / splash landing view and authentication screen displayed before navigating into the main `Dashboard` shell.

---

### Module 1: Dashboard
- **Directory:** `src/pages/Dashboard/` & `src/components/dashboard/`
- **Primary File:** `src/pages/Dashboard/Dashboard.jsx`
- **Design Reference:** `design/index.png`
- **Scope:**
  - Top summary KPI cards (`StatCard.jsx`)
  - Weekly student attendance bar chart (`WeeklyAttendanceChart.jsx`)
  - Daily attendance status donut chart (`DailyAttendanceStatus.jsx`)
  - Recent students table (`RecentStudentsList.jsx`)
  - Quick actions list (`QuickActions.jsx`)
  - Alerts and notifications panel (`AlertsPanel.jsx`)

---

### Module 2: Teachers
- **Directory:** `src/pages/Teachers/`
- **Primary File:** `src/pages/Teachers/Teachers.jsx`
- **Design Reference:** `design/teachers.png`
- **Scope:**
  - Teachers grid view displaying teacher name, avatar, assigned group count, and student count
  - Add/manage teacher action trigger in the page banner

---

### Module 3: Students (Students, Groups & Attendance)
- **Directory:** `src/pages/Students/`
- **Primary Files:**
  - `src/pages/Students/Students.jsx` (Design: `design/students.png`)
  - `src/pages/Students/Groups.jsx` (Design: `design/groups.png`)
  - `src/pages/Students/Attendance.jsx` (Design: `design/attendance.png`)
- **Scope:**
  - **Students View:** Filterable student table by level (`الكل`, `المستوى الأول`, `المستوى الثاني`, `المستوى الثالث`), showing student name, group, teacher, Hifz progress bar, and daily attendance badge.
  - **Groups View:** Study circles (`المجموعات`) cards displaying group name, level, assigned teacher, schedule time, and enrolled student count.
  - **Attendance View:** Group filter tabs and daily attendance recording table (`حاضر`, `غائب`, `متأخر` status toggles).

---

### Module 4: QuranProgress (Hifz Tracking)
- **Directory:** `src/pages/QuranProgress/`
- **Primary File:** `src/pages/QuranProgress/QuranProgress.jsx`
- **Design Reference:** `design/hifz.png`
- **Scope:**
  - Student memorization progress cards showing student profile, current Surah, current Ayah reached, and overall completion percentage bar
  - Add Hifz session action trigger in the page banner

---

### Module 5: Payments
- **Directory:** `src/pages/Payments/`
- **Primary File:** `src/pages/Payments/Payments.jsx`
- **Design Reference:** `design/payments.png`
- **Scope:**
  - 3 financial summary cards (Collected amount `المحصّل`, Remaining amount `المتبقي`, Overdue count `مدفوعات متأخرة`)
  - Monthly student payments table showing student, month, fee amount, and payment status badge (`مدفوع` / `متأخر`)

---

### Module 6: Reports
- **Directory:** `src/pages/Reports/`
- **Primary File:** `src/pages/Reports/Reports.jsx`
- **Design Reference:** `design/reports.png`
- **Scope:**
  - Report cards grid (`تقرير الحضور الأسبوعي`, `تقرير الحفظ الشهري`, `تقرير المدفوعات`, `تقرير المعلمين`) with PDF download triggers (`تنزيل PDF`)

---

### Module 7: Settings
- **Directory:** `src/pages/Settings/`
- **Primary File:** `src/pages/Settings/Settings.jsx`
- **Design Reference:** `design/settings.png`
- **Scope:**
  - School information form (`اسم المدرسة`, `اسم المدير`, `رقم الهاتف`, `الرسوم الشهرية`)
  - System preferences (`اللغة`, `المظهر`) and save changes trigger (`حفظ التغييرات`)

