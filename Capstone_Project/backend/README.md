# Digital Library Backend — Spring Boot Microservices

Java 17 · Spring Boot 3.3 · Spring Data JPA · Spring Security + JWT · MySQL 8 · Maven multi-module build.

## Modules

| Module | Port | Responsibility |
|---|---|---|
| `api-gateway` | 4000 | Routes `/api/**` to the owning service (the frontend only talks to the gateway) |
| `auth-service` | 4001 | Register, login, JWT, demo-data seeding |
| `user-service` | 4002 | Member management, profile, change password |
| `book-service` | 4003 | Books + categories, search, availability |
| `issue-service` | 4004 | Issue, return, renew, reports |
| `fine-service` | 4005 | Overdue fines: list, pay, waive |
| `reservation-service` | 4006 | Reserve, approve/reject, cancel, collect |
| `common` | — | Shared library: JPA entities, repositories, JWT security, DTOs, business rules |

## Prerequisites

- JDK 17+
- Maven 3.9+
- MySQL 8 running (database `library_db` is created automatically)

## Run

```bash
cd backend
cp .env.example .env        # set DB_USER / DB_PASSWORD for your MySQL
mvn -DskipTests package     # build all modules
./scripts/run-all.sh        # auth first (schema + seed), then all services + gateway
```

Or run a single service during development:

```bash
mvn -pl auth-service -am spring-boot:run
```

API base URL: `http://localhost:4000/api` · Health: `http://localhost:4000/health`
(each service also exposes `GET /health` and `/actuator/health` on its own port).

## Demo accounts (seeded by AuthService)

| Role | Email | Password |
|---|---|---|
| Admin / Librarian | `admin@library.com` | `Admin@123` |
| Student | `student@library.com` | `Student@123` |
| Faculty | `faculty@library.com` | `Faculty@123` |

## Configuration (environment variables)

`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `FINE_PER_DAY`,
and gateway routing URLs `AUTH_SERVICE_URL`, `USER_SERVICE_URL`, `BOOK_SERVICE_URL`,
`ISSUE_SERVICE_URL`, `FINE_SERVICE_URL`, `RESERVATION_SERVICE_URL`.
See `.env.example`. Hibernate uses `ddl-auto: update`; reference DDL is in `database/schema.sql`.

## Business rules

- Due dates: Student 14 days, Faculty 30 days. One 7-day renewal (not when overdue).
- Overdue fine: ₹10/day (`FINE_PER_DAY`), created automatically on late return.
- Borrowing limits: Student 3, Faculty/Admin 5 active issues.
- Issue/collect blocked for deactivated members or members with unpaid fines.
- Reservation approval gives a 3-day pickup window; collect converts it into an issue.
- Copy counts are updated transactionally with pessimistic locking on the book row.

## Tests

```bash
mvn test    # fine/due-date/borrowing-limit unit tests (no database needed)
```

## Docker

The `Dockerfile` builds every module and produces one runtime image containing all
service jars; `../docker-compose.yml` starts MySQL plus one container per service.
