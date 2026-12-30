# Digital Library — Frontend

React + Vite single-page app for the Digital Library Management capstone.
Students/faculty search and reserve books, track issues, due dates and fines;
the librarian (admin) manages books, categories, members, issues, returns,
reservations, fines and reports. Plain CSS, no UI library, `fetch` for API calls.

## Run locally

Prerequisite: the backend API running (default `http://localhost:4000/api`)
with MySQL connected and demo users seeded.

```bash
cd Capstone_Project/frontend
cp .env.example .env      # optional — defaults to http://localhost:4000/api
npm install
npm run dev               # http://localhost:5173
```

Production build:

```bash
npm run build             # outputs dist/
npm run preview           # preview the production build on port 5173
```

Docker:

```bash
docker build -t library-frontend --build-arg VITE_API_URL=http://localhost:4000/api .
docker run -p 5173:5173 library-frontend
```

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:4000/api` | Backend API base URL (baked in at build time) |

Auth token and user are stored in `localStorage` as `library_token` /
`library_user` and sent as `Authorization: Bearer <token>`.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Librarian / Admin | `admin@library.com` | `Admin@123` |
| Student | `student@library.com` | `Student@123` |

New students and faculty can self-register from the Register tab
(admin accounts are not self-service).

## Case-study flow to try

1. Log in as the student → **Books** → search “Java” → **Reserve this book**.
2. Log in as admin → **Reservations** → **Approve**, then **Collect / Issue**
   when the student picks it up.
3. As the student → **My Books** shows the issue with its due date;
   **Renew** extends it if allowed.
4. As admin → **Issues & Returns** → **Return**. Returned before the due
   date ⇒ fine ₹0; returned late ⇒ an overdue fine appears under **Fines**,
   where the student can pay it and the admin can waive it.

## Structure

```
frontend/
├── index.html
├── vite.config.js          # dev/preview server on port 5173
├── Dockerfile
├── .env.example
└── src/
    ├── main.jsx            # React entry point
    ├── App.jsx             # Landing/auth, dashboard, books, issues,
    │                       # reservations, fines, users, reports, profile
    ├── api.js              # fetch wrapper, token handling, {success,data} unwrap
    ├── styles.css          # all styling (responsive, sidebar layout)
    └── components/
        └── ui.jsx          # badges, modal, spinner, empty states, date/₹ formatting
```

## Features

- Public landing page, login and student/faculty registration with backend
  error messages and demo-credential shortcuts.
- Role-based sidebar (ADMIN / STUDENT / FACULTY); admin-only Members & Reports.
- Dashboard stat cards, due-soon/overdue alerts, popular books, quick actions.
- Book search, category filter, available-only toggle, reserve; admin
  add/edit/delete books and manage categories.
- Issue/return/renew with due-date countdowns; reservation
  approve/reject/collect/cancel; fines with pay/waive and unpaid totals (₹).
- Member management (activate/deactivate, role change, soft delete),
  reports with overdue table, popular titles and client-side CSV export.
- Profile editing and password change, toast feedback, confirm dialogs,
  loading and empty states throughout.
