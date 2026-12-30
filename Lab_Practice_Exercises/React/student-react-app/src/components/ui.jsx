import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

// Exercise 1: Welcome component with student info
export function Welcome() {
  return (
    <section className="hero">
      <span className="eyebrow">Exercise 1 · Project Setup &amp; First Component</span>
      <h1>Welcome to the Student React App</h1>
      <p>Hands-on lab exercises covering components, props, state, events, forms, HOCs,
         Context API, routing, Node.js and backend integration — all in one app.</p>
      <div className="hero-info">
        <div><strong>Student</strong><span>Abhiraj Kumar</span></div>
        <div><strong>Roll Number</strong><span>2300032685</span></div>
        <div><strong>Department</strong><span>Computer Science &amp; Engineering</span></div>
        <div><strong>Course</strong><span>WTN Java Full Stack — Phase 2</span></div>
      </div>
    </section>
  );
}

// Exercise 2: Header / Footer
export function Header() {
  return (
    <header className="topbar">
      <div className="brand"><span className="brand-mark">S</span>
        <div><strong>Student React App</strong><small>Lab Practice Exercises</small></div>
      </div>
      <nav className="topnav">
        <Link to="/">Home</Link><Link to="/students">Students</Link>
        <Link to="/courses">Courses</Link><Link to="/about">About</Link>
      </nav>
    </header>
  );
}
export function Footer() {
  return <footer className="footer">Student React App · WTN Phase 2 Lab Practice · Built with React + Vite · Roll No. 2300032685</footer>;
}

// Exercise 2 & 3: reusable StudentCard receiving props
export function StudentCard({ id, name, department, marks, roll, email }) {
  const grade = marks >= 90 ? 'A+' : marks >= 80 ? 'A' : marks >= 70 ? 'B' : marks >= 40 ? 'C' : 'F';
  return (
    <article className="student-card">
      <div className="avatar">{name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
      <h3>{name}</h3>
      <p className="muted">{department}{roll ? ` · ${roll}` : ''}</p>
      {email && <p className="muted small">{email}</p>}
      <div className="marks-row"><span>Marks: <strong>{marks}/100</strong></span>
        <span className={`pill ${marks >= 40 ? 'ok' : 'bad'}`}>{marks >= 40 ? 'Pass' : 'Fail'} · {grade}</span></div>
      <div className="bar"><i style={{ width: `${marks}%` }} /></div>
      {id && <Link className="btn btn-ghost btn-sm" to={`/students/${id}`}>View details</Link>}
    </article>
  );
}

// Exercise 2: StudentList (composition of StudentCard) + StudentDetails
export function StudentList({ students }) {
  return <div className="grid cards">{students.map((s) => <StudentCard key={s.id} {...s} />)}</div>;
}
export function StudentDetails({ student }) {
  if (!student) return <p className="empty">Select a student to see details.</p>;
  return (
    <div className="panel">
      <h3>Student Details</h3>
      <dl className="details">
        <div><dt>ID</dt><dd>{student.id}</dd></div>
        <div><dt>Name</dt><dd>{student.name}</dd></div>
        <div><dt>Roll</dt><dd>{student.roll}</dd></div>
        <div><dt>Department</dt><dd>{student.department}</dd></div>
        <div><dt>Email</dt><dd>{student.email}</dd></div>
        <div><dt>Gender</dt><dd>{student.gender}</dd></div>
        <div><dt>Marks</dt><dd>{student.marks} ({student.marks >= 40 ? 'Pass' : 'Fail'})</dd></div>
      </dl>
    </div>
  );
}
export function CourseList({ courses }) {
  return (
    <ul className="list">{courses.map((c) => (
      <li key={c.id}><strong>{c.name}</strong><span className="pill info">{c.credits} credits</span></li>))}
    </ul>
  );
}

// Exercise 6: Higher Order Component withLogger
export function withLogger(Wrapped, label) {
  return function WithLogger(props) {
    const [logs, setLogs] = useState([]);
    useEffect(() => {
      const msg = `${label} mounted at ${new Date().toLocaleTimeString()}`;
      console.log('[withLogger]', msg);
      setLogs((l) => [...l, msg]);
      return () => console.log('[withLogger]', `${label} unmounted`);
    }, []);
    return (
      <div className="hoc-wrap">
        <div className="hoc-badge">withLogger HOC · {label}</div>
        <Wrapped {...props} />
        <p className="log-line">{logs.join(' · ') || 'Logging…'}</p>
      </div>
    );
  };
}

// Exercise 6: Render Props example
export function DataProvider({ data, children }) {
  const [query, setQuery] = useState('');
  const filtered = data.filter((d) => JSON.stringify(d).toLowerCase().includes(query.toLowerCase()));
  return children({ query, setQuery, filtered });
}

// Exercise 4: Class component lifecycle demo
export class LifecycleDemo extends React.Component {
  constructor(props) { super(props); this.state = { count: 0, logs: ['constructor: state initialized'] }; }
  componentDidMount() { this.setState((s) => ({ logs: [...s.logs, 'componentDidMount: component added to DOM (API calls go here)'] })); }
  componentDidUpdate(prevProps, prevState) {
    if (prevState.count !== this.state.count) {
      this.setState((s) => ({ logs: [...s.logs, `componentDidUpdate: count ${prevState.count} → ${this.state.count}`] }));
    }
  }
  componentWillUnmount() { console.log('LifecycleDemo unmounted — cleanup here'); }
  render() {
    return (
      <div className="panel">
        <h3>Class Lifecycle Demo</h3>
        <p>Count: <strong>{this.state.count}</strong></p>
        <button className="btn btn-primary btn-sm" onClick={() => this.setState((s) => ({ count: s.count + 1 }))}>Increment (triggers update)</button>
        <ol className="log-list">{this.state.logs.map((l, i) => <li key={i}>{l}</li>)}</ol>
      </div>
    );
  }
}
