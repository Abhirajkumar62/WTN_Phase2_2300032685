import { NavLink, Route, Routes } from 'react-router-dom';
import { Header, Footer } from './components/ui.jsx';
import { useAuth } from './context/AuthContext.jsx';
import {
  HomePage, PropsStatePage, EventsPage, FormsPage, HocPage, LoginPage,
  ProtectedRoute, DashboardPage, StudentsLayout, StudentListPage,
  TopStudentsPage, StudentDetailPage, CoursesPage, AboutPage, BackendCrudPage,
} from './pages/pages.jsx';

const NAV = [
  ['/', '1-2 · Home & Components'],
  ['/props-state', '3 · Props & State'],
  ['/events', '4 · Events, Refs, Lifecycle'],
  ['/forms', '5 · Forms & Validation'],
  ['/hoc', '6 · HOC & Render Props'],
  ['/login', '7 · Context Login'],
  ['/dashboard', '7 · Protected Dashboard'],
  ['/students', '8 · Students (Nested)'],
  ['/courses', '8 · Courses'],
  ['/about', '8 · About'],
  ['/backend', '10 · Backend CRUD'],
];

export default function App() {
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <Header />
      <div className="layout">
        <aside className="sidebar">
          <h2>Lab Exercises</h2>
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'side-link active' : 'side-link'}>{label}</NavLink>
          ))}
          <div className="side-user">
            {user ? (<><p><strong>{user.name}</strong><br /><small>{user.email}</small></p>
              <button className="btn btn-sm" onClick={logout}>Logout</button></>)
              : <p className="muted">Not logged in</p>}
          </div>
          <p className="muted small">Exercise 9 (Node.js) is in the <code>nodejs-exercises/</code> folder — run with <code>node</code>.</p>
        </aside>
        <main className="content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/props-state" element={<PropsStatePage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/forms" element={<FormsPage />} />
            <Route path="/hoc" element={<HocPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/students" element={<StudentsLayout />}>
              <Route index element={<StudentListPage />} />
              <Route path="top" element={<TopStudentsPage />} />
            </Route>
            <Route path="/students/:id" element={<StudentDetailPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/backend" element={<BackendCrudPage />} />
            <Route path="*" element={<div className="panel"><h1>404 — Page Not Found</h1></div>} />
          </Routes>
        </main>
      </div>
      <Footer />
    </div>
  );
}
