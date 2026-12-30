# Digital Library Management Platform

A complete, real-world style library management system for students, faculty, and the librarian (admin). Members search the catalogue, reserve books, collect them from the library desk, track due dates, return books, and pay overdue fines. The admin manages the catalogue, members, circulation, reservations, fines, and reports.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Backend | Java 17 + Spring Boot 3.3 microservices (Spring Web, Spring Data JPA, Spring Security) |
| Build | Maven multi-module (`backend/pom.xml`) |
| Database | MySQL 8 |
| Authentication | JWT + bcrypt password hashing |
| Deployment | Docker Compose (MySQL + 6 services + gateway + frontend) |

## Architecture

```text
                         ┌────────────────────┐
   Student / Faculty ───▶│  React Frontend    │  http://localhost:5173
   Admin / Librarian ───▶│  (Vite)            │
                         └─────────┬──────────┘
                                   │ REST + JWT
                         ┌─────────▼──────────┐
                         │   API Gateway      │  :4000
                         └─────────┬──────────┘
        ┌──────────┬──────────┬────┴─────┬──────────┬──────────────┐
        ▼          ▼          ▼          ▼          ▼              ▼
   AuthService UserService BookService IssueService FineService ReservationService
      :4001      :4002       :4003       :4004       :4005          :4006
        └──────────┴──────────┴────┬─────┴──────────┴──────────────┘
                                   ▼
                              MySQL :3306
                         (database: library_db)
```

| Microservice | Responsibility |
|---|---|
| **AuthService** | Registration, login, JWT issuing, current-user profile |
| **UserService** | Member management (admin), profile update, change password |
| **BookService** | Books + categories CRUD, search, availability |
| **IssueService** | Issue, return, renew, due dates, library reports |
| **FineService** | Overdue fine listing, payment, waiver |
| **ReservationService** | Reserve, approve/reject, cancel, collect (converts to issue) |

> For capstone simplicity the services share one MySQL database while remaining separate processes with separate responsibilities and ports. In a production deployment each service would own its database and communicate through events/APIs.

## Functional modules

1. **Student and Librarian Authentication** — register (Student/Faculty), login, role-based access (ADMIN / STUDENT / FACULTY), JWT-protected APIs.
2. **Book and Category Management** — admin adds/edits/deletes books and categories, copy counts, shelf location, ISBN uniqueness.
3. **Book Search and Availability** — search by title/author/ISBN, filter by category and availability, live available-copy counts.
4. **Book Issue Management** — admin issues a book to a member; borrowing limits (Student 3, Faculty 5); blocked when unpaid fines exist.
5. **Book Return Management** — admin processes returns; copies are restored transactionally.
6. **Due Date and Fine Calculation** — due in 14 days (Student) / 30 days (Faculty); overdue fine **₹10 per day**, created automatically on late return; one 7-day renewal allowed.
7. **Reservation Management** — member reserves a book → admin approves (3-day pickup window) → admin collects/issues it at the desk.
8. **Library Reports** — dashboard totals, overdue list with CSV export, most-issued books, fine collection summary.

## Case study flow

> A student searches for a Java programming book, reserves it, collects it from the library and returns it before the due date.

1. Login as `student@library.com` / `Student@123`.
2. Go to **Books**, search **“Java”** → *Java Programming*, *Head First Java*, *Effective Java* appear with availability.
3. Click **Reserve** on *Java Programming*.
4. Logout, login as admin `admin@library.com` / `Admin@123` → **Reservations** → **Approve**, then **Collect / Issue**. The book is issued with a due date 14 days ahead and available copies decrease by 1.
5. Login as the student → **My Books** shows the issued book and due date.
6. As admin → **Issues** → **Return**. Returned before the due date, so the fine is **₹0** and the copy becomes available again.
7. To see a fine: issue a book, change its `due_date` in MySQL to a past date, then return it — a fine of ₹10 × overdue days is created and the student can pay it from **Fines**.

## Run locally (without Docker)

### Prerequisites
- JDK 17+ and Maven 3.9+ (backend)
- Node.js 18+ (frontend only)
- MySQL 8 running locally

### 1. Backend + database

```bash
cd Capstone_Project/backend
cp .env.example .env        # set DB_USER / DB_PASSWORD to your MySQL credentials
mvn -DskipTests package     # build all Spring Boot modules
./scripts/run-all.sh        # AuthService first (creates schema + seeds demo data),
                            # then the other 5 microservices + API gateway
```

Hibernate (`ddl-auto: update`) creates the tables in `library_db` automatically, and
AuthService seeds categories, books and the demo accounts on first start — no manual
SQL step is needed. Reference DDL is in `backend/database/schema.sql`.

Backend API: `http://localhost:4000/api` · Health check: `http://localhost:4000/health`

### 2. Frontend

```bash
cd Capstone_Project/frontend
cp .env.example .env        # VITE_API_URL=http://localhost:4000/api
npm install
npm run dev                 # http://localhost:5173
```

## Run with Docker (recommended demo)

```bash
cd Capstone_Project
docker compose up --build
```

This starts MySQL, then AuthService (which creates the schema and seeds demo data), the other five Spring Boot microservices, the API gateway, and serves the frontend at `http://localhost:5173`.

## Demo accounts (seeded)

| Role | Email | Password |
|---|---|---|
| Admin / Librarian | `admin@library.com` | `Admin@123` |
| Student | `student@library.com` | `Student@123` |
| Faculty | `faculty@library.com` | `Faculty@123` |

New students, faculty and admin/librarian accounts can self-register from the **Register** page by choosing their role. The seeded admin above can manage the whole library (books, categories, issues, reservations, fines, members and reports).

## Project structure

```text
Capstone_Project/
├── docker-compose.yml
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # pages: dashboard, books, issues, reservations,
│   │   │                      #        fines, users, reports, profile, auth
│   │   ├── api.js             # API client + token handling
│   │   ├── components/ui.jsx  # badges, modals, toasts helpers
│   │   └── styles.css
│   ├── package.json
│   └── Dockerfile
└── backend/                     # Spring Boot, Maven multi-module
    ├── pom.xml                  # parent POM (modules below)
    ├── common/                  # shared library: JPA entities, repositories,
    │                            # Spring Security + JWT, DTOs, business rules
    ├── api-gateway/             # :4000, routes /api/** to services
    ├── auth-service/            # :4001, register/login + demo-data seeding
    ├── user-service/            # :4002, member management
    ├── book-service/            # :4003, books + categories
    ├── issue-service/           # :4004, issue/return/renew + reports
    ├── fine-service/            # :4005, fines
    ├── reservation-service/     # :4006, reservations
    ├── database/schema.sql      # reference MySQL DDL
    ├── scripts/run-all.sh       # build + start all services locally
    └── Dockerfile               # multi-stage Maven build, one image with all jars
```

## Database tables

`users` · `categories` · `books` · `issues` · `reservations` · `fines` — with foreign keys, unique email/ISBN/category constraints, and indexes on search/status columns. See [`backend/database/schema.sql`](backend/database/schema.sql).

## API summary

All responses use `{ "success": true, "data": ... }` or `{ "success": false, "message": "..." }`. Protected routes need `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register student/faculty |
| POST | `/api/auth/login` | Public | Login, receive JWT |
| GET | `/api/auth/me` | Member | Current user |
| GET/PATCH/DELETE | `/api/users`, `/api/users/:id` | Admin | Member management |
| GET | `/api/books?search=&category_id=&available=true` | Member | Search catalogue |
| POST/PUT/DELETE | `/api/books`, `/api/books/:id` | Admin | Book management |
| GET/POST/PUT/DELETE | `/api/categories` | Member/Admin | Categories |
| GET/POST | `/api/issues` | Member/Admin | List / issue a book |
| POST | `/api/issues/:id/return` | Admin | Return + fine calculation |
| POST | `/api/issues/:id/renew` | Owner/Admin | Renew for 7 days (once) |
| GET/POST | `/api/reservations` | Member | List / reserve a book |
| PATCH | `/api/reservations/:id/approve` · `/reject` · `/cancel` | Admin/Owner | Reservation decisions |
| POST | `/api/reservations/:id/collect` | Admin | Collect reservation → issue |
| GET | `/api/fines` | Member/Admin | Fine list |
| POST | `/api/fines/:id/pay` | Owner/Admin | Pay fine |
| PATCH | `/api/fines/:id/waive` | Admin | Waive fine |
| GET | `/api/reports/summary` · `/overdue` · `/popular` | Admin | Library reports |
| GET | `/api/reports/dashboard` | Member | Personal/admin dashboard stats |

## Tests

```bash
cd backend && mvn test      # fine calculation, due days, borrowing limits (JUnit)
cd frontend && npm run build
```

## Notes for viva / evaluation

- Passwords are BCrypt-hashed (Spring Security); plain passwords are never stored or returned. APIs are stateless with JWT bearer tokens.
- Issue/collect/return run inside Spring `@Transactional` methods with JPA pessimistic locking on the book row so two members cannot take the last copy at the same time.
- Availability is maintained as `available_copies` and restored on return (capped at `total_copies`).
- Overdue status is computed from `due_date`, so it is always current without a cron job.
- Fine payment is recorded in-system (no external payment gateway in this capstone scope).
