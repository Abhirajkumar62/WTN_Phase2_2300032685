import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom';
import { students, courses } from '../data.js';
import { Welcome, StudentList, StudentDetails, StudentCard, CourseList, withLogger, DataProvider, LifecycleDemo } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const LoggedStudentList = withLogger(StudentList, 'StudentList');
const LoggedCourseList = withLogger(CourseList, 'CourseList');

export function HomePage() {
  return (<>
    <Welcome />
    <section className="panel"><h2>Exercise 2 · Components &amp; Composition</h2>
      <p className="muted">Header, Footer, StudentList, StudentDetails and reusable StudentCard composed together with 5 student records.</p>
      <StudentList students={students} /></section>
  </>);
}

export function PropsStatePage() {
  const [count, setCount] = useState(0);
  const [subjects, setSubjects] = useState({ Java: 92, React: 88, DBMS: 85, Spring: 90 });
  const [query, setQuery] = useState('');
  const total = Object.values(subjects).reduce((a, b) => a + Number(b || 0), 0);
  const average = (total / Object.keys(subjects).length).toFixed(2);
  const found = students.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()) || s.department.toLowerCase().includes(query.toLowerCase()));
  return (<div className="stack">
    <h1>Props &amp; State</h1>
    <section className="panel"><h2>StudentCard with Props (id, name, department, marks)</h2>
      <div className="grid cards"><StudentCard id={1} name="Abhiraj Kumar" department="CSE" marks={92} /></div></section>
    <section className="panel"><h2>Counter with useState</h2>
      <p className="big">{count}</p>
      <div className="row">
        <button className="btn btn-primary" onClick={() => setCount(count + 1)}>Increment</button>
        <button className="btn" onClick={() => setCount(count - 1)}>Decrement</button>
        <button className="btn btn-ghost" onClick={() => setCount(0)}>Reset</button>
      </div></section>
    <section className="panel"><h2>Marks Calculator</h2>
      <div className="grid form-grid">{Object.entries(subjects).map(([sub, val]) => (
        <label key={sub}>{sub}<input type="number" min="0" max="100" value={val}
          onChange={(e) => setSubjects({ ...subjects, [sub]: e.target.value })} /></label>))}
      </div>
      <p>Total: <strong>{total}/400</strong> · Average: <strong>{average}</strong> ·
        Result: <span className={`pill ${average >= 40 ? 'ok' : 'bad'}`}>{average >= 40 ? 'PASS' : 'FAIL'}</span></p></section>
    <section className="panel"><h2>Student Search with State</h2>
      <input className="search" placeholder="Search by name or department…" value={query} onChange={(e) => setQuery(e.target.value)} />
      {found.length ? <StudentList students={found} /> : <p className="empty">No students match “{query}”.</p>}</section>
  </div>);
}

export function EventsPage() {
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [refValue, setRefValue] = useState('');
  const [showClass, setShowClass] = useState(true);
  const [effectCount, setEffectCount] = useState(0);
  const [effectLog, setEffectLog] = useState([]);
  const inputRef = useRef(null);
  const boxRef = useRef(null);
  useEffect(() => {
    setEffectLog((l) => [...l, `useEffect ran (count = ${effectCount})`]);
    return () => console.log('useEffect cleanup for count', effectCount);
  }, [effectCount]);
  return (<div className="stack">
    <h1>Events, Refs &amp; Lifecycle</h1>
    <section className="panel"><h2>Events: onClick, onChange, onSubmit</h2>
      <form onSubmit={(e) => { e.preventDefault(); setSubmitted(text); }}>
        <input placeholder="Type something (onChange)…" value={text} onChange={(e) => setText(e.target.value)} />
        <p className="muted">Live value: {text || '—'} · Characters: {text.length}</p>
        <div className="row">
          <button type="submit" className="btn btn-primary">Submit (onSubmit)</button>
          <button type="button" className="btn" onClick={() => alert(`onClick fired! Value: ${text || '(empty)'}`)}>Click Me (onClick)</button>
        </div>
      </form>
      {submitted && <p className="success">Submitted: {submitted}</p>}</section>
    <section className="panel"><h2>useRef: Focus, Read Input &amp; DOM Access</h2>
      <div className="row wrap">
        <input ref={inputRef} placeholder="Uncontrolled input via ref" />
        <button className="btn btn-primary" onClick={() => inputRef.current.focus()}>Focus Input</button>
        <button className="btn" onClick={() => setRefValue(inputRef.current.value)}>Read Value via Ref</button>
        <button className="btn" onClick={() => { boxRef.current.style.background = 'linear-gradient(135deg,#6366f1,#ec4899)'; boxRef.current.style.color = '#fff'; }}>Style Box via DOM Ref</button>
      </div>
      {refValue && <p className="success">Ref value: {refValue}</p>}
      <div ref={boxRef} className="ref-box">DOM element accessed with useRef</div></section>
    <section className="panel"><h2>Lifecycle: Class vs Hooks</h2>
      <button className="btn btn-ghost" onClick={() => setShowClass(!showClass)}>{showClass ? 'Unmount' : 'Mount'} class component</button>
      {showClass && <LifecycleDemo />}
      <div className="panel inner"><h3>useEffect Equivalent</h3>
        <p>Effect count: <strong>{effectCount}</strong></p>
        <button className="btn btn-primary btn-sm" onClick={() => setEffectCount(effectCount + 1)}>Trigger useEffect</button>
        <ol className="log-list">{effectLog.slice(-6).map((l, i) => <li key={i}>{l}</li>)}</ol>
      </div></section>
  </div>);
}

const emptyForm = { name: '', roll: '', email: '', department: 'CSE', gender: 'Male' };
function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = 'Name is required';
  if (!/^\d{10}$/.test(f.roll)) e.roll = 'Roll number must be exactly 10 digits';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Enter a valid email address';
  if (!f.department) e.department = 'Department is required';
  if (!f.gender) e.gender = 'Gender is required';
  return e;
}
export function FormsPage() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [uncontrolled, setUncontrolled] = useState(null);
  const uName = useRef(), uRoll = useRef(), uEmail = useRef(), uDept = useRef();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submitControlled = (e) => {
    e.preventDefault();
    const errs = validate(form); setErrors(errs);
    if (!Object.keys(errs).length) setResult(form);
  };
  const submitUncontrolled = (e) => {
    e.preventDefault();
    const data = { name: uName.current.value, roll: uRoll.current.value, email: uEmail.current.value, department: uDept.current.value, gender: e.target.gender.value };
    const errs = validate(data); setErrors(errs);
    if (!Object.keys(errs).length) setUncontrolled(data);
  };
  const fields = (values, onChange, refs) => (<>
    <label>Full Name<input {...(refs ? { ref: uName } : { value: values.name, onChange: onChange('name') })} placeholder="e.g. Abhiraj Kumar" />{errors.name && <em>{errors.name}</em>}</label>
    <label>Roll Number<input {...(refs ? { ref: uRoll } : { value: values.roll, onChange: onChange('roll') })} placeholder="10 digits" />{errors.roll && <em>{errors.roll}</em>}</label>
    <label>Email<input {...(refs ? { ref: uEmail } : { value: values.email, onChange: onChange('email') })} placeholder="name@example.com" />{errors.email && <em>{errors.email}</em>}</label>
    <label>Department<select {...(refs ? { ref: uDept } : { value: values.department, onChange: onChange('department') })}>
      {['CSE', 'ECE', 'IT', 'MECH', 'EEE'].map((d) => <option key={d}>{d}</option>)}</select></label>
    <fieldset><legend>Gender</legend>
      {['Male', 'Female', 'Other'].map((g) => (
        <label key={g} className="radio"><input type="radio" name={refs ? 'gender' : 'gender-c'} value={g}
          {...(refs ? { defaultChecked: g === 'Male' } : { checked: values.gender === g, onChange: onChange('gender') })} /> {g}</label>))}
    </fieldset>
  </>);
  return (<div className="stack">
    <h1>Student Registration Form</h1>
    <div className="grid two">
      <section className="panel"><h2>Controlled Form (useState)</h2>
        <form className="form" onSubmit={submitControlled}>{fields(form, set, false)}
          <button className="btn btn-primary">Register Student</button></form>
        {result && <div className="success"><strong>Registered (controlled):</strong>
          <pre>{JSON.stringify(result, null, 2)}</pre></div>}</section>
      <section className="panel"><h2>Uncontrolled Form (useRef)</h2>
        <form className="form" onSubmit={submitUncontrolled}>{fields(null, null, true)}
          <button className="btn btn-primary">Register Student</button></form>
        {uncontrolled && <div className="success"><strong>Registered (uncontrolled):</strong>
          <pre>{JSON.stringify(uncontrolled, null, 2)}</pre></div>}</section>
    </div>
    <p className="muted">Validation: all fields required · email format · roll number exactly 10 digits. Submitted details are displayed below each form.</p>
  </div>);
}

export function HocPage() {
  return (<div className="stack">
    <h1>Higher Order Components &amp; Render Props</h1>
    <section className="panel"><h2>withLogger HOC wrapping StudentList</h2>
      <LoggedStudentList students={students.slice(0, 3)} /></section>
    <section className="panel"><h2>withLogger HOC wrapping CourseList</h2>
      <LoggedCourseList courses={courses} /></section>
    <section className="panel"><h2>Render Props Example</h2>
      <DataProvider data={students}>{({ query, setQuery, filtered }) => (<>
        <input className="search" placeholder="Filter via render props…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <ul className="list">{filtered.map((s) => <li key={s.id}><strong>{s.name}</strong><span>{s.department} · {s.marks} marks</span></li>)}</ul>
      </>)}</DataProvider></section>
    <section className="panel"><h2>HOC vs Render Props vs Hooks — Comparison</h2>
      <table className="table"><thead><tr><th>Pattern</th><th>How it works</th><th>Pros</th><th>Cons</th></tr></thead>
      <tbody>
        <tr><td><strong>HOC</strong></td><td>Function takes a component, returns enhanced component</td><td>Reusable logic, clean JSX at usage</td><td>Wrapper nesting, prop name collisions</td></tr>
        <tr><td><strong>Render Props</strong></td><td>Component receives a function as child/prop</td><td>Explicit data flow, flexible rendering</td><td>Nested callbacks, verbose JSX</td></tr>
        <tr><td><strong>Hooks</strong></td><td>useState/useEffect/custom hooks</td><td>Simplest, no nesting, composable</td><td>Rules of hooks must be followed</td></tr>
      </tbody></table></section>
  </div>);
}

export function LoginPage() {
  const { user, login, logout } = useAuth();
  const [name, setName] = useState('Abhiraj Kumar');
  const [email, setEmail] = useState('student@example.com');
  const navigate = useNavigate();
  if (user) return (<div className="panel narrow"><h1>Already logged in</h1>
    <p>Welcome, <strong>{user.name}</strong> ({user.email}) · Role: {user.role}</p>
    <div className="row"><Link className="btn btn-primary" to="/dashboard">Go to Student Dashboard</Link>
    <button className="btn" onClick={logout}>Logout</button></div></div>);
  return (<div className="panel narrow"><h1>Login (Context API)</h1>
    <form className="form" onSubmit={(e) => { e.preventDefault(); login(name, email); navigate('/dashboard'); }}>
      <label>Name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
      <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      <button className="btn btn-primary">Login</button></form>
    <p className="muted">Auth state is shared app-wide through React Context. The dashboard route is protected.</p></div>);
}
export function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}
export function DashboardPage() {
  const { user, logout } = useAuth();
  return (<div className="stack"><h1>Student Dashboard (Protected Route)</h1>
    <section className="panel"><p>Logged in as <strong>{user.name}</strong> · {user.email} · {user.role}</p>
      <div className="grid cards">
        <div className="stat"><strong>{students.length}</strong><span>Students</span></div>
        <div className="stat"><strong>{courses.length}</strong><span>Courses</span></div>
        <div className="stat"><strong>{(students.reduce((a, s) => a + s.marks, 0) / students.length).toFixed(1)}</strong><span>Average marks</span></div>
      </div>
      <button className="btn" onClick={logout}>Logout</button></section>
    <StudentList students={students} /></div>);
}

export function StudentsLayout() {
  return (<div className="stack"><h1>Students (Nested Routing)</h1>
    <nav className="tabs"><Link to="/students">All Students</Link><Link to="/students/top">Top Performers</Link></nav>
    <Outlet /></div>);
}
export function StudentListPage() { return <StudentList students={students} />; }
export function TopStudentsPage() {
  return <StudentList students={[...students].sort((a, b) => b.marks - a.marks).slice(0, 3)} />;
}
export function StudentDetailPage() {
  const { id } = useParams();
  const student = students.find((s) => s.id === Number(id));
  return (<div className="stack"><h1>Student Detail — Dynamic Route /students/:id</h1>
    <StudentDetails student={student} />
    <Link className="btn btn-ghost" to="/students">← Back to students</Link></div>);
}
export function CoursesPage() {
  return (<div className="stack"><h1>Courses</h1><section className="panel"><CourseList courses={courses} /></section></div>);
}
export function AboutPage() {
  return (<div className="stack"><h1>About</h1><section className="panel">
    <p>This app demonstrates the React lab exercises: setup, components, props &amp; state, events/refs/lifecycle,
       forms &amp; validation, HOC &amp; render props, Context API with protected routes, React Router
       (nested + dynamic routes), Node.js scripts, and Spring Boot backend integration.</p></section></div>);
}

const API = 'http://localhost:8081/students';
export function BackendCrudPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  async function load() {
    setLoading(true); setError('');
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error(`Backend responded ${res.status}`);
      const data = await res.json();
      setItems(Array.isArray(data) ? data : data.data || []);
    } catch {
      setError('Backend offline — start the Spring Boot student service on port 8081 (or via API gateway 8080), then click Retry. The UI below still works for preview.');
      setItems(students); // graceful fallback preview data
    } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function submit(e) {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setNotice(Object.values(errs).join(' · ')); return; }
    try {
      const res = await fetch(editingId ? `${API}/${editingId}` : API, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, marks: 0 }),
      });
      if (!res.ok) throw new Error();
      setNotice(editingId ? 'Student updated.' : 'Student registered.');
      setForm(emptyForm); setEditingId(null); load();
    } catch { setNotice('Could not save — backend offline. Start the service on 8081 and retry.'); }
  }
  async function remove(id) {
    if (!window.confirm('Delete this student?')) return;
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setNotice('Student deleted.'); load();
    } catch { setNotice('Delete failed — backend offline.'); }
  }
  const visible = items.filter((s) => JSON.stringify(s).toLowerCase().includes(query.toLowerCase()));
  return (<div className="stack">
    <h1>Backend Integration — Student CRUD</h1>
    <p className="muted">Fetch API to <code>{API}</code> (Spring Boot student-service; through API gateway use <code>http://localhost:8080/students</code>).
       Register, list, update, delete and search with loading + error states.</p>
    {error && <div className="alert">{error} <button className="btn btn-sm" onClick={load}>Retry</button></div>}
    {notice && <p className="success">{notice}</p>}
    <section className="panel"><h2>{editingId ? 'Update Student' : 'Register Student'}</h2>
      <form className="form grid form-grid" onSubmit={submit}>
        <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Roll<input value={form.roll} onChange={(e) => setForm({ ...form, roll: e.target.value })} /></label>
        <label>Email<input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Department<select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
          {['CSE', 'ECE', 'IT', 'MECH', 'EEE'].map((d) => <option key={d}>{d}</option>)}</select></label>
        <label>Gender<select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
          {['Male', 'Female', 'Other'].map((g) => <option key={g}>{g}</option>)}</select></label>
        <div className="row"><button className="btn btn-primary">{editingId ? 'Update' : 'Register'}</button>
          {editingId && <button type="button" className="btn" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}</div>
      </form></section>
    <section className="panel"><h2>Students {loading && '(loading…)'}</h2>
      <input className="search" placeholder="Search students…" value={query} onChange={(e) => setQuery(e.target.value)} />
      {loading ? <p className="empty">Loading students…</p> : visible.length ? (
        <table className="table"><thead><tr><th>ID</th><th>Name</th><th>Roll</th><th>Department</th><th>Email</th><th>Actions</th></tr></thead>
          <tbody>{visible.map((s) => (<tr key={s.id}><td>{s.id}</td><td>{s.name}</td><td>{s.roll}</td><td>{s.department}</td><td>{s.email}</td>
            <td><div className="row">
              <button className="btn btn-sm" onClick={() => { setEditingId(s.id); setForm({ name: s.name || '', roll: s.roll || '', email: s.email || '', department: s.department || 'CSE', gender: s.gender || 'Male' }); }}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={() => remove(s.id)}>Delete</button>
            </div></td></tr>))}</tbody></table>
      ) : <p className="empty">No students found.</p>}
    </section></div>);
}
