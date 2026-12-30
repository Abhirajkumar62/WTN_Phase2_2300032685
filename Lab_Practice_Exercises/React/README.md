# React Lab Practice Exercises

Student: **Abhiraj Kumar** · Roll No. **2300032685** · WTN Java Full Stack Phase 2

All React hands-on exercises are implemented in one runnable Vite + React app
(`student-react-app/`), plus Node.js exercises in `nodejs-exercises/`.

## Run the React app

```bash
cd student-react-app
npm install
npm run dev        # http://localhost:5174
npm run build      # production build
```

## Run the Node.js exercises

```bash
cd nodejs-exercises
node server.js          # HTTP server -> http://localhost:3001/students
node modules-demo.js    # built-in + custom modules, EventEmitter
node buffers-demo.js    # Buffer create/read/slice/concat
node streams-fs-demo.js # read/write streams + fs operations
```

## Exercise → Page / File mapping

| # | Exercise | Where |
|---|----------|-------|
| 1 | Project setup + Welcome component with student info | `student-react-app/` (Vite) · Home page `/` · `Welcome` in `src/components/ui.jsx` |
| 2 | Components: Header, Footer, StudentList, StudentDetails, reusable StudentCard, 5 records | Home page `/` · `src/components/ui.jsx`, data in `src/data.js` |
| 3 | Props & State: StudentCard props, counter, marks calculator, student search | Page `/props-state` · `PropsStatePage` in `src/pages/pages.jsx` |
| 4 | Events (onClick/onChange/onSubmit), useRef, class lifecycle + useEffect | Page `/events` · `EventsPage`, `LifecycleDemo` in `src/components/ui.jsx` |
| 5 | Forms: Student Registration, controlled + uncontrolled, validation, submitted details | Page `/forms` · `FormsPage` |
| 6 | HOC `withLogger` (StudentList & CourseList), render props, comparison notes | Page `/hoc` · `withLogger`/`DataProvider` in `src/components/ui.jsx` |
| 7 | Context API auth (login/logout/user) + protected Student Dashboard | Pages `/login`, `/dashboard` · `src/context/AuthContext.jsx`, `ProtectedRoute` |
| 8 | Routing (react-router-dom): Home/Student/Courses/About, nested, dynamic `/students/:id` | `src/App.jsx` routes · `/students`, `/students/top`, `/students/:id`, `/courses`, `/about` |
| 9 | Node.js: HTTP server with student JSON, modules, buffers, streams, fs | `nodejs-exercises/` (`server.js`, `modules-demo.js`, `buffers-demo.js`, `streams-fs-demo.js`, `students.js`) |
| 10 | Backend integration: Student CRUD via fetch to `http://localhost:8081/students` (gateway `8080`), search, loading/error states, offline fallback | Page `/backend` · `BackendCrudPage` |

## Notes

- Routing uses **react-router-dom** (installed from npm).
- Exercise 10 expects the Spring Boot student-service on port **8081**
  (or the API gateway on **8080**). If the backend is offline, the page shows
  a clear fallback message and preview data instead of breaking.
- Design: clean, colorful, professional CSS with sidebar navigation
  (`src/styles.css`), no emoji icons.
