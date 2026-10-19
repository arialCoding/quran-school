# [Project Name] — Quran School Management Desktop App

A desktop application that helps Quran schools manage students, teachers, groups, memorization progress, attendance, and payments, replacing paper notebooks and scattered spreadsheets with one reliable, searchable record.

> Academic project for the Software Engineering module - ENSIA, 2026/2027.

---

## Table of Contents
1. [Problem Statement](#problem-statement)
2. [Target Users](#target-users)
3. [Key Features](#key-features)
4. [Roles & Permissions](#roles--permissions)
5. [Functional Requirements](#functional-requirements)
6. [Non-Functional Requirements](#non-functional-requirements)
7. [Architecture Overview](#architecture-overview)
8. [Tech Stack](#tech-stack)
9. [Getting Started](#getting-started)
10. [Project Management](#project-management)
11. [Team](#team)
12. [License](#license)

---

## Problem Statement

Many Quran schools still track students on paper or spreadsheets. This causes recurring problems:

- **Slow access to student information**: records are spread across many files or notebooks.
- **Difficult updates**: editing a record means searching through a large number of student files.
- **Risk of data loss**: paper notebooks are often kept by the student and can be lost or damaged.
- **Time-consuming record keeping**: logging new memorization or reviewing a student's history by hand takes valuable lesson time.
- **Weak reporting**: school administrators lack quick statistics on progress, attendance, and income.

## Target Users

This application is designed for **Quran schools in general**, regardless of size or structure. It supports:

- **School administrators**, who manage the school and its data.
- **Teachers**, who follow up on the students in their own groups.

## Key Features

- **Student management**: register, search, edit, and archive students.
- **Teacher management**: administrators create and manage teacher accounts.
- **Group management**: organize students into groups, with an optional maximum capacity and age range per group.
- **Memorization tracking**: record new memorization and revision sessions per student, with full history.
- **Attendance tracking**: record daily attendance per group and student.
- **Payment tracking**: record student payments and view school income.
- **Reports and statistics**: memorization, attendance, and income reports, filterable by student, group, month, and year.
- **Role-based access**: each user sees and edits only what their role allows.
- **Local, offline-first data**: all data is stored in a local database; Only a local network is required.

## Roles & Permissions

| Capability | Administrator | Teacher |
|---|:---:|:---:|
| Manage teacher accounts | ✅ | ❌ |
| Manage groups | ✅ | ❌ |
| Register / edit any student | ✅ | ❌ |
| View and edit students **of their own groups** | ✅ | ✅ |
| Record memorization and attendance (own groups) | ✅ | ✅ |
| Record payments | ✅ | ❌ |
| View school-wide reports | ✅ | ❌ |
| View reports for own groups | ✅ | ✅ |
| Backup / restore and system settings | ✅ | ❌ |

Teachers do not self-register. **Accounts are created by the administrator**, who gives each teacher their credentials.

## Functional Requirements

### Student management
- Register a student with: first name, last name, date of birth, guardian's phone number, school level, and previously memorized portion (if any).
- Prevent enrollment in a group that has reached its maximum capacity (configurable, default: 30).
- Search, filter, edit, and archive student records.

### Teacher management
- Register a teacher with: first name, last name, date of birth, phone number, email, and profession.
- Create, deactivate, and reset credentials for teacher accounts.
- Assign one or more groups to a teacher.

### Group management
- Create groups with a name, age range, maximum capacity, and assigned teacher.

### Memorization tracking
- Log new memorization and revision for each student, with date, surah/verse range, and optional evaluation.
- View a student's full memorization history and progress.

### Attendance
- Record presence/absence per session for each group.
- Compute attendance rates per student and per group.

### Payments
- Record student payments (amount, date, period covered).
- View payment status per student and total income per year.

### Reports
- Memorization progress per **student** and per **group**, **monthly** and **yearly**.
- School income (student payments), **yearly**.
- Attendance rate per group.
- Export reports (e.g., PDF / CSV).

### Authentication & authorization
- Login with username and password, with permissions enforced by role.
- Teachers can only modify students belonging to their own groups.

## Non-Functional Requirements

- **Usability**: simple interface suited to non-technical staff; full right-to-left (Arabic) support.
- **Performance**: common operations (search, save, open a student record) respond in under 2 seconds with several thousand student records.
- **Security**: hashed passwords, role-based access control, and protection of personal data, especially data about minors.
- **Portability**: runs on common desktop operating systems [Windows / Linux / macOS].
- **Maintainability**: modular code, documented

## Architecture Overview

The application follows a **host–client** model on a local network:

```
┌─────────────────────────────┐
│        Host device          │
│  ┌───────────────────────┐  │
│  │ Application + Local   │  │
│  │ Database              │  │
│  └───────────────────────┘  │
└──────────────▲──────────────┘
               │  login with credentials
     ┌─────────┴─────────┐
     │                   │
 Teacher device      Teacher device
```

- The school's data lives in **one local database on a single host device**.
- Teachers are registered by the administrator and **connect to the host device using their credentials**.
- No cloud service or internet connection is required.

## Tech Stack

| Layer | Technology |
|---|---|
| Language | Javascript |
| UI framework | ReactJS |
| Backend framework | ExpressJS |
| Database | SQLite |
| Version control | Git + GitHub |


**First launch**: an initial administrator account is created, and the administrator can then register teachers and groups.

## Project Management

- **Team Agreement (PDF)**: [`docs/project_file.pdf`](docs/project_file.pdf)
- **Documentation**: [`docs/`](docs/)

## Team

| Name | Role | Main technical area |
|---|---|---|
| TRARI Mohammed El Mehdi | Scrum master | Backend development |
| GHEZALI Bilal | Product Owner | Frontend development |
| SOLTANI Ahmed | Developer | frontend development |
| MAHDJOUBI Manel | Developer | frontend development |
| MAACHACHA Asma | Developer | frontend development |

