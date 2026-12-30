# WTN Phase 2 — 2300032685

## Capstone Project: Digital Library Management Platform

A full-stack digital library system where students and faculty can search books, reserve them, collect/issue them, return them, and monitor overdue fines — while the librarian (admin) manages books, categories, members, issues, returns, reservations, fines, and reports.

👉 **Project code and complete setup instructions are in [`Capstone_Project/`](Capstone_Project/README.md)**

```text
Capstone_Project/
├── frontend/   React + Vite user interface (admin + student/faculty)
├── backend/    Spring Boot (Java 17) microservices + MySQL, Maven multi-module
└── docker-compose.yml   Run MySQL + all services + frontend together
```

### Microservices (Spring Boot)
AuthService · UserService · BookService · IssueService · FineService · ReservationService — behind an API Gateway, sharing a `common` module (JPA entities, Spring Security + JWT, DTOs, business rules).

### Demo accounts (after database seed)
| Role | Email | Password |
|---|---|---|
| Admin / Librarian | `admin@library.com` | `Admin@123` |
| Student | `student@library.com` | `Student@123` |
| Faculty | `faculty@library.com` | `Faculty@123` |
