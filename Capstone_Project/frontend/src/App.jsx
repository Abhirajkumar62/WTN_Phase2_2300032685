import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, asArray, clearAuth, getStoredUser, getToken, qs, storeAuth } from './api.js';
import { Badge, EmptyState, ErrorBox, Field, Modal, Spinner, daysUntil, fmtDate, fmtMoney, pick } from './components/ui.jsx';

const isAdmin = (user) => user?.role === 'ADMIN';

/* ---------------- Toast ---------------- */
function useToasts() {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);
  const push = useCallback((message, type = 'success') => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  return { toasts, push };
}

function Toasts({ toasts }) {
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>{t.type === 'error' ? '⚠️' : '✅'} {t.message}</div>
      ))}
    </div>
  );
}

/* ---------------- Public / Auth ---------------- */
function AuthScreens({ onAuthed, notify }) {
  const [mode, setMode] = useState('landing'); // landing | login | register
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [login, setLogin] = useState({ email: '', password: '' });
  const [reg, setReg] = useState({
    name: '', email: '', password: '', role: 'STUDENT', phone: '', department: '', member_id: ''
  });

  async function handleLogin(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const data = await api('/auth/login', { method: 'POST', body: login });
      const token = data?.token || data?.accessToken;
      let user = data?.user;
      if (token) storeAuth(token, user);
      if (!user && token) {
        user = await api('/auth/me');
        user = user?.user || user;
        storeAuth(token, user);
      }
      if (!token || !user) throw new Error('Login succeeded but no session was returned by the server.');
      notify(`Welcome back, ${user.name}!`);
      onAuthed(user);
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const data = await api('/auth/register', { method: 'POST', body: reg });
      const token = data?.token || data?.accessToken;
      const user = data?.user;
      if (token && user) {
        storeAuth(token, user);
        notify(`Account created — welcome, ${user.name}!`);
        onAuthed(user);
      } else {
        notify('Registration successful. Please log in.');
        setLogin({ email: reg.email, password: '' });
        setMode('login');
      }
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  }

  const demoBox = (
    <div className="demo-box">
      <strong>Demo accounts</strong>
      <button type="button" className="demo-row" onClick={() => { setLogin({ email: 'admin@library.com', password: 'Admin@123' }); setMode('login'); }}>
        <span>👑 Librarian / Admin</span><code>admin@library.com / Admin@123</code>
      </button>
      <button type="button" className="demo-row" onClick={() => { setLogin({ email: 'student@library.com', password: 'Student@123' }); setMode('login'); }}>
        <span>🎓 Student</span><code>student@library.com / Student@123</code>
      </button>
      <span className="field-hint">Tap a row to fill the login form.</span>
    </div>
  );

  if (mode === 'landing') {
    return (
      <div className="landing">
        <header className="landing-nav">
          <div className="brand"><span className="brand-mark">📖</span> LibraManage</div>
          <div className="row-gap">
            <button className="btn btn-ghost" onClick={() => setMode('login')}>Log in</button>
            <button className="btn btn-primary" onClick={() => setMode('register')}>Register</button>
          </div>
        </header>

        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">Digital Library Management Platform</span>
            <h1>Search, reserve, borrow and return books — without the queue at the desk.</h1>
            <p>
              Students and faculty can check live availability, reserve a title and track due dates and fines.
              Librarians manage the catalogue, issues, returns, reservations and reports from one dashboard.
            </p>
            <div className="row-gap">
              <button className="btn btn-primary btn-lg" onClick={() => setMode('register')}>Create student account</button>
              <button className="btn btn-outline btn-lg" onClick={() => setMode('login')}>I already have an account</button>
            </div>
            {demoBox}
          </div>
          <div className="hero-card" aria-hidden="true">
            <div className="hero-book hero-book-a">Java Programming</div>
            <div className="hero-book hero-book-b">Data Structures</div>
            <div className="hero-book hero-book-c">Operating Systems</div>
            <div className="hero-stat"><strong>Live availability</strong><span>Copies, shelf location &amp; due dates</span></div>
          </div>
        </section>

        <section className="feature-grid">
          {[
            ['🔎', 'Book Search & Availability', 'Search by title, author or ISBN, filter by category and see exactly how many copies are on the shelf.'],
            ['📌', 'Reservations', 'Reserve an available or in-demand book, get librarian approval, then collect it from the desk.'],
            ['🔁', 'Issue, Renew & Return', 'Clear issue and due dates, one-tap renewal, and returns recorded instantly by the librarian.'],
            ['💸', 'Due Dates & Fines', 'Overdue fines are calculated automatically in ₹ — pay or get them waived, with full history.'],
            ['👥', 'Student, Faculty & Admin', 'Role-based access: members manage their own books, librarians manage everything.'],
            ['📊', 'Library Reports', 'Overdue lists, most-popular titles and collection summaries, exportable to CSV.']
          ].map(([icon, title, text]) => (
            <article key={title} className="feature-card">
              <div className="feature-icon">{icon}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </section>

        <section className="flow-card">
          <h2>How borrowing works</h2>
          <ol className="flow-steps">
            <li><strong>Search</strong><span>Find a Java programming book in the catalogue.</span></li>
            <li><strong>Reserve</strong><span>Tap Reserve — the librarian approves your request.</span></li>
            <li><strong>Collect</strong><span>Pick it up at the desk; it is issued to your account.</span></li>
            <li><strong>Read &amp; renew</strong><span>Track the due date, renew if you need more time.</span></li>
            <li><strong>Return</strong><span>Return before the due date and the fine stays ₹0.</span></li>
          </ol>
        </section>
        <footer className="landing-foot">Capstone Project · Auth · Users · Books · Issues · Fines · Reservations · Reports</footer>
      </div>
    );
  }

  return (
    <div className="auth-wrap">
      <button className="btn btn-ghost" onClick={() => { setMode('landing'); setError(''); }}>← Back to home</button>
      <div className="auth-card">
        <div className="brand brand-center"><span className="brand-mark">📖</span> LibraManage</div>
        <div className="tabs" role="tablist">
          <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => { setMode('login'); setError(''); }}>Log in</button>
          <button className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => { setMode('register'); setError(''); }}>Register</button>
        </div>
        <ErrorBox message={error} />

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="form">
            <Field label="Email">
              <input type="email" required autoComplete="email" placeholder="you@college.edu"
                value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} />
            </Field>
            <Field label="Password">
              <input type="password" required autoComplete="current-password" placeholder="Your password"
                value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
            </Field>
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
            {demoBox}
          </form>
        ) : (
          <form onSubmit={handleRegister} className="form">
            <div className="form-grid">
              <Field label="Full name">
                <input required placeholder="e.g. Ananya Sharma" value={reg.name}
                  onChange={(e) => setReg({ ...reg, name: e.target.value })} />
              </Field>
              <Field label="I am a">
                <select value={reg.role} onChange={(e) => setReg({ ...reg, role: e.target.value })}>
                  <option value="STUDENT">Student</option>
                  <option value="FACULTY">Faculty</option>
                </select>
              </Field>
              <Field label="Email">
                <input type="email" required autoComplete="email" placeholder="you@college.edu" value={reg.email}
                  onChange={(e) => setReg({ ...reg, email: e.target.value })} />
              </Field>
              <Field label="Password">
                <input type="password" required autoComplete="new-password" placeholder="Minimum 6 characters" value={reg.password}
                  onChange={(e) => setReg({ ...reg, password: e.target.value })} />
              </Field>
              <Field label="Phone">
                <input placeholder="+91 98765 43210" value={reg.phone}
                  onChange={(e) => setReg({ ...reg, phone: e.target.value })} />
              </Field>
              <Field label="Department">
                <input placeholder="e.g. Computer Science" value={reg.department}
                  onChange={(e) => setReg({ ...reg, department: e.target.value })} />
              </Field>
              <Field label="Member / Roll ID">
                <input placeholder="e.g. 2300032685" value={reg.member_id}
                  onChange={(e) => setReg({ ...reg, member_id: e.target.value })} />
              </Field>
            </div>
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
            <p className="field-hint">Librarian (admin) accounts are created by the library — use the demo admin login to explore admin features.</p>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---------------- Dashboard ---------------- */
function DashboardPage({ user, notify, go }) {
  const [state, setState] = useState({ loading: true, dash: null, summary: null, issues: [], popular: [], errors: [] });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    const calls = [
      api('/reports/dashboard'),
      api('/issues'),
      api('/reports/popular')
    ];
    if (isAdmin(user)) calls.push(api('/reports/summary'));
    const results = await Promise.allSettled(calls);
    const errors = [];
    const val = (i, fallback) => {
      if (results[i]?.status === 'fulfilled') return results[i].value;
      if (results[i]) errors.push(results[i].reason?.message || 'Some data could not be loaded.');
      return fallback;
    };
    setState({
      loading: false,
      dash: val(0, null),
      issues: asArray(val(1, [])),
      popular: asArray(val(2, []), ['popular']),
      summary: isAdmin(user) ? val(3, null) : null,
      errors: [...new Set(errors)]
    });
  }, [user]);

  useEffect(() => { load(); }, [load]);

  if (state.loading) return <Spinner label="Loading your dashboard…" />;

  const src = { ...(state.summary || {}), ...(state.dash || {}) };
  const activeIssues = state.issues.filter((i) => ['ISSUED', 'OVERDUE', 'RENEWED'].includes(String(i.status).toUpperCase()));
  const overdue = activeIssues.filter((i) => {
    const d = daysUntil(i.due_date);
    return String(i.status).toUpperCase() === 'OVERDUE' || (d !== null && d < 0);
  });
  const dueSoon = activeIssues.filter((i) => {
    const d = daysUntil(i.due_date);
    return d !== null && d >= 0 && d <= 3;
  });

  const cards = [
    ['📚', 'Total books', pick(src, ['total_books', 'totalBooks', 'books', 'book_count'], '—')],
    ['✅', 'Available copies', pick(src, ['available_copies', 'availableCopies', 'available_books', 'availableBooks'], '—')],
    ['🔁', isAdmin(user) ? 'Books currently issued' : 'My active issues',
      pick(src, ['issued_books', 'issuedBooks', 'active_issues', 'activeIssues', 'currently_issued'], activeIssues.length)],
    ['⏰', 'Overdue', pick(src, ['overdue_books', 'overdueBooks', 'overdue_count', 'overdueCount', 'overdue'], overdue.length)],
    ['📌', 'Pending reservations', pick(src, ['pending_reservations', 'pendingReservations', 'reservations'], '—')],
    ['💸', isAdmin(user) ? 'Unpaid fines' : 'My unpaid fines',
      (() => { const v = pick(src, ['unpaid_fines', 'unpaidFines', 'total_unpaid_fine', 'unpaid_fine_amount', 'total_fines'], null); return v === null ? '—' : fmtMoney(v); })()]
  ];
  if (isAdmin(user)) {
    cards.splice(1, 0, ['👥', 'Registered members', pick(src, ['total_users', 'totalUsers', 'users', 'member_count'], '—')]);
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{isAdmin(user) ? 'Librarian dashboard' : `Hello, ${user.name.split(' ')[0]} 👋`}</h1>
          <p>{isAdmin(user)
            ? 'Catalogue, circulation, reservations and fines at a glance.'
            : 'Your borrowed books, due dates and reservations at a glance.'}</p>
        </div>
        <div className="row-gap">
          <button className="btn btn-outline" onClick={load}>↻ Refresh</button>
          <button className="btn btn-primary" onClick={() => go('books')}>🔎 Search books</button>
        </div>
      </div>

      {state.errors.length > 0 && (
        <div className="alert alert-warn">Some sections could not be loaded: {state.errors.join(' ')}</div>
      )}

      <div className="stat-grid">
        {cards.map(([icon, label, value]) => (
          <div key={label} className="stat-card">
            <span className="stat-icon">{icon}</span>
            <div><strong>{value}</strong><span>{label}</span></div>
          </div>
        ))}
      </div>

      {(overdue.length > 0 || dueSoon.length > 0) && (
        <section className="panel alert-panel">
          <h2>⚠️ Needs attention</h2>
          {overdue.map((i) => (
            <div key={`o-${i.id}`} className="alert-row danger">
              <span><strong>{i.book_title}</strong>{isAdmin(user) && i.user_name ? ` — ${i.user_name}` : ''} was due {fmtDate(i.due_date)} ({Math.abs(daysUntil(i.due_date) || 0)} day(s) overdue)</span>
              <button className="btn btn-ghost btn-sm" onClick={() => go('issues')}>View</button>
            </div>
          ))}
          {dueSoon.map((i) => (
            <div key={`d-${i.id}`} className="alert-row warn">
              <span><strong>{i.book_title}</strong>{isAdmin(user) && i.user_name ? ` — ${i.user_name}` : ''} is due {fmtDate(i.due_date)} ({daysUntil(i.due_date)} day(s) left) — return on time to keep the fine ₹0</span>
              <button className="btn btn-ghost btn-sm" onClick={() => go('issues')}>View / Renew</button>
            </div>
          ))}
        </section>
      )}

      <div className="two-col">
        <section className="panel">
          <div className="panel-head"><h2>{isAdmin(user) ? 'Recent active issues' : 'My current books'}</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => go('issues')}>See all →</button></div>
          {activeIssues.length === 0
            ? <EmptyState icon="📭" title="No books currently issued" hint={isAdmin(user) ? 'Issue a book from the Issues page.' : 'Search the catalogue and reserve your first book.'}
                action={<button className="btn btn-primary btn-sm" onClick={() => go('books')}>Browse books</button>} />
            : (
              <ul className="mini-list">
                {activeIssues.slice(0, 6).map((i) => (
                  <li key={i.id}>
                    <div><strong>{i.book_title}</strong><span>{i.author || ''}{isAdmin(user) && i.user_name ? ` · ${i.user_name}` : ''}</span></div>
                    <div className="mini-meta"><Badge value={i.status} /><span>Due {fmtDate(i.due_date)}</span></div>
                  </li>
                ))}
              </ul>
            )}
        </section>

        <section className="panel">
          <div className="panel-head"><h2>🔥 Popular in the library</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => go('books')}>Catalogue →</button></div>
          {state.popular.length === 0
            ? <EmptyState icon="🌱" title="No borrowing trends yet" hint="Popular titles will appear here once books start circulating." />
            : (
              <ol className="mini-list ranked">
                {state.popular.slice(0, 6).map((b, idx) => (
                  <li key={b.id || b.book_id || idx}>
                    <span className="rank">{idx + 1}</span>
                    <div><strong>{b.title || b.book_title}</strong><span>{b.author || ''}</span></div>
                    <span className="muted">{pick(b, ['issue_count', 'times_issued', 'borrow_count', 'count', 'total_issues'], '')} {pick(b, ['issue_count', 'times_issued', 'borrow_count', 'count', 'total_issues'], '') !== '' ? 'issues' : ''}</span>
                  </li>
                ))}
              </ol>
            )}
        </section>
      </div>

      <section className="panel">
        <h2>Quick actions</h2>
        <div className="quick-grid">
          <button onClick={() => go('books')}>🔎<span>Search &amp; reserve a book</span></button>
          <button onClick={() => go('issues')}>🔁<span>{isAdmin(user) ? 'Issue / return books' : 'My books & renewals'}</span></button>
          <button onClick={() => go('reservations')}>📌<span>{isAdmin(user) ? 'Approve reservations' : 'My reservations'}</span></button>
          <button onClick={() => go('fines')}>💸<span>{isAdmin(user) ? 'Fines & waivers' : 'My fines'}</span></button>
          {isAdmin(user) && <button onClick={() => go('users')}>👥<span>Manage members</span></button>}
          {isAdmin(user) && <button onClick={() => go('reports')}>📊<span>Reports &amp; CSV export</span></button>}
        </div>
      </section>
    </div>
  );
}

/* ---------------- Books + Categories ---------------- */
const emptyBook = {
  title: '', author: '', isbn: '', category_id: '', publisher: '',
  published_year: '', total_copies: 1, description: '', shelf_location: ''
};

function BooksPage({ user, notify, go }) {
  const admin = isAdmin(user);
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [bookModal, setBookModal] = useState(null); // {mode:'add'|'edit', form}
  const [catForm, setCatForm] = useState({ id: null, name: '', description: '' });

  const loadCategories = useCallback(async () => {
    try { setCategories(asArray(await api('/categories'))); } catch { /* shown via books error */ }
  }, []);

  const loadBooks = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const data = await api(`/books${qs({ search, category_id: categoryId, available: availableOnly ? 'true' : '' })}`);
      setBooks(asArray(data));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [search, categoryId, availableOnly]);

  useEffect(() => { loadCategories(); }, [loadCategories]);
  useEffect(() => {
    const t = setTimeout(loadBooks, 300);
    return () => clearTimeout(t);
  }, [loadBooks]);

  async function reserve(book) {
    if (!window.confirm(`Reserve "${book.title}"? The librarian will approve it, then you collect it from the desk.`)) return;
    setBusyId(book.id);
    try {
      await api('/reservations', { method: 'POST', body: { book_id: book.id } });
      notify(`Reserved "${book.title}". Track approval under Reservations.`);
      go('reservations');
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusyId(null); }
  }

  async function saveBook(e) {
    e.preventDefault();
    const form = { ...bookModal.form };
    form.category_id = form.category_id ? Number(form.category_id) : null;
    form.total_copies = Number(form.total_copies || 0);
    form.published_year = form.published_year ? Number(form.published_year) : null;
    setBusyId('book-form');
    try {
      if (bookModal.mode === 'edit') {
        await api(`/books/${form.id}`, { method: 'PUT', body: form });
        notify(`Updated "${form.title}".`);
      } else {
        await api('/books', { method: 'POST', body: form });
        notify(`Added "${form.title}" to the catalogue.`);
      }
      setBookModal(null);
      loadBooks();
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusyId(null); }
  }

  async function deleteBook(book) {
    if (!window.confirm(`Delete "${book.title}" from the catalogue? This cannot be undone.`)) return;
    setBusyId(book.id);
    try {
      await api(`/books/${book.id}`, { method: 'DELETE' });
      notify(`Deleted "${book.title}".`);
      loadBooks();
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusyId(null); }
  }

  async function saveCategory(e) {
    e.preventDefault();
    setBusyId('cat-form');
    try {
      if (catForm.id) {
        await api(`/categories/${catForm.id}`, { method: 'PUT', body: { name: catForm.name, description: catForm.description } });
        notify(`Category "${catForm.name}" updated.`);
      } else {
        await api('/categories', { method: 'POST', body: { name: catForm.name, description: catForm.description } });
        notify(`Category "${catForm.name}" created.`);
      }
      setCatForm({ id: null, name: '', description: '' });
      loadCategories(); loadBooks();
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusyId(null); }
  }

  async function deleteCategory(cat) {
    if (!window.confirm(`Delete category "${cat.name}"? Books in it may become uncategorised.`)) return;
    try {
      await api(`/categories/${cat.id}`, { method: 'DELETE' });
      notify(`Category "${cat.name}" deleted.`);
      if (String(categoryId) === String(cat.id)) setCategoryId('');
      loadCategories(); loadBooks();
    } catch (err) { notify(err.message, 'error'); }
  }

  const setForm = (patch) => setBookModal((m) => ({ ...m, form: { ...m.form, ...patch } }));

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>📚 Book catalogue</h1>
          <p>{admin ? 'Manage titles, copies and categories.' : 'Search for a book (try “Java”), check availability and reserve it.'}</p>
        </div>
        {admin && <button className="btn btn-primary" onClick={() => setBookModal({ mode: 'add', form: { ...emptyBook } })}>＋ Add book</button>}
      </div>

      <div className="toolbar">
        <input className="search-input" placeholder="🔎 Search title, author or ISBN…" value={search}
          onChange={(e) => setSearch(e.target.value)} aria-label="Search books" />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label className="toggle">
          <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} />
          Available only
        </label>
        <span className="muted">{books.length} title(s)</span>
      </div>

      <ErrorBox message={error} onRetry={loadBooks} />
      {loading ? <Spinner label="Loading books…" /> : books.length === 0 ? (
        <EmptyState icon="🔍" title="No books match your search"
          hint={search ? `Nothing found for “${search}”. Try a shorter title or clear the filters.` : 'The catalogue is empty right now.'}
          action={<button className="btn btn-outline btn-sm" onClick={() => { setSearch(''); setCategoryId(''); setAvailableOnly(false); }}>Clear filters</button>} />
      ) : (
        <div className="book-grid">
          {books.map((book) => {
            const available = Number(book.available_copies ?? 0);
            return (
              <article key={book.id} className="book-card">
                <div className="book-spine" aria-hidden="true">{(book.title || '?').slice(0, 1)}</div>
                <div className="book-body">
                  <div className="book-title-row">
                    <h3>{book.title}</h3>
                    <span className={`badge ${available > 0 ? 'badge-green' : 'badge-red'}`}>
                      {available > 0 ? `${available} available` : 'All issued'}
                    </span>
                  </div>
                  <p className="book-author">by {book.author}</p>
                  <div className="book-meta">
                    {book.category_name && <span>🏷️ {book.category_name}</span>}
                    {book.isbn && <span>ISBN {book.isbn}</span>}
                    {book.publisher && <span>{book.publisher}{book.published_year ? ` · ${book.published_year}` : ''}</span>}
                    {book.shelf_location && <span>📍 Shelf {book.shelf_location}</span>}
                    <span>{available} / {book.total_copies ?? '—'} copies on shelf</span>
                  </div>
                  {book.description && <p className="book-desc">{book.description}</p>}
                  <div className="card-actions">
                    {!admin && (
                      <button className="btn btn-primary btn-sm" disabled={busyId === book.id}
                        onClick={() => reserve(book)}>
                        {busyId === book.id ? 'Reserving…' : available > 0 ? '📌 Reserve this book' : '📌 Reserve (join queue)'}
                      </button>
                    )}
                    {admin && (
                      <>
                        <button className="btn btn-outline btn-sm"
                          onClick={() => setBookModal({ mode: 'edit', form: { ...emptyBook, ...book, category_id: book.category_id ?? '' } })}>✏️ Edit</button>
                        <button className="btn btn-danger-ghost btn-sm" disabled={busyId === book.id}
                          onClick={() => deleteBook(book)}>🗑️ Delete</button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {admin && (
        <section className="panel">
          <div className="panel-head"><h2>🏷️ Categories</h2><span className="muted">{categories.length} categor{categories.length === 1 ? 'y' : 'ies'}</span></div>
          <form className="inline-form" onSubmit={saveCategory}>
            <input required placeholder="Category name (e.g. Programming)" value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
            <input placeholder="Description (optional)" value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
            <button className="btn btn-primary" disabled={busyId === 'cat-form'}>
              {catForm.id ? 'Save category' : '＋ Add category'}
            </button>
            {catForm.id && (
              <button type="button" className="btn btn-ghost"
                onClick={() => setCatForm({ id: null, name: '', description: '' })}>Cancel edit</button>
            )}
          </form>
          {categories.length === 0
            ? <p className="muted">No categories yet — add your first one above.</p>
            : (
              <div className="chip-list">
                {categories.map((c) => (
                  <span key={c.id} className="chip">
                    {c.name}{c.book_count !== undefined ? ` (${c.book_count})` : ''}
                    <button aria-label={`Edit ${c.name}`} onClick={() => setCatForm({ id: c.id, name: c.name, description: c.description || '' })}>✏️</button>
                    <button aria-label={`Delete ${c.name}`} onClick={() => deleteCategory(c)}>✕</button>
                  </span>
                ))}
              </div>
            )}
        </section>
      )}

      {bookModal && (
        <Modal wide title={bookModal.mode === 'edit' ? 'Edit book' : 'Add a new book'} onClose={() => setBookModal(null)}>
          <form className="form" onSubmit={saveBook}>
            <div className="form-grid">
              <Field label="Title *"><input required value={bookModal.form.title} onChange={(e) => setForm({ title: e.target.value })} placeholder="e.g. Java: The Complete Reference" /></Field>
              <Field label="Author *"><input required value={bookModal.form.author} onChange={(e) => setForm({ author: e.target.value })} placeholder="e.g. Herbert Schildt" /></Field>
              <Field label="ISBN"><input value={bookModal.form.isbn || ''} onChange={(e) => setForm({ isbn: e.target.value })} /></Field>
              <Field label="Category">
                <select value={bookModal.form.category_id} onChange={(e) => setForm({ category_id: e.target.value })}>
                  <option value="">— No category —</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Publisher"><input value={bookModal.form.publisher || ''} onChange={(e) => setForm({ publisher: e.target.value })} /></Field>
              <Field label="Published year"><input type="number" min="1000" max="2100" value={bookModal.form.published_year || ''} onChange={(e) => setForm({ published_year: e.target.value })} /></Field>
              <Field label="Total copies *"><input type="number" min="0" required value={bookModal.form.total_copies} onChange={(e) => setForm({ total_copies: e.target.value })} /></Field>
              <Field label="Shelf location"><input value={bookModal.form.shelf_location || ''} onChange={(e) => setForm({ shelf_location: e.target.value })} placeholder="e.g. A-3" /></Field>
            </div>
            <Field label="Description">
              <textarea rows="3" value={bookModal.form.description || ''} onChange={(e) => setForm({ description: e.target.value })}
                placeholder="What is this book about?" />
            </Field>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setBookModal(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={busyId === 'book-form'}>
                {busyId === 'book-form' ? 'Saving…' : bookModal.mode === 'edit' ? 'Save changes' : 'Add book'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- Issues ---------------- */
function IssuesPage({ user, notify, go }) {
  const admin = isAdmin(user);
  const [issues, setIssues] = useState([]);
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [issueForm, setIssueForm] = useState({ user_id: '', book_id: '' });

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      setIssues(asArray(await api(`/issues${qs({ status, search })}`)));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [status, search]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    if (!admin) return;
    (async () => {
      const [u, b] = await Promise.allSettled([api('/users'), api('/books?available=true')]);
      if (u.status === 'fulfilled') setUsers(asArray(u.value).filter((x) => x.role !== 'ADMIN' && x.is_active !== false && x.is_active !== 0));
      if (b.status === 'fulfilled') setBooks(asArray(b.value));
    })();
  }, [admin, issues.length]);

  async function issueBook(e) {
    e.preventDefault();
    setBusyId('issue-form');
    try {
      await api('/issues', { method: 'POST', body: { user_id: Number(issueForm.user_id), book_id: Number(issueForm.book_id) } });
      notify('Book issued successfully. The member can now see the due date under My Books.');
      setIssueForm({ user_id: '', book_id: '' });
      load();
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusyId(null); }
  }

  async function act(issue, action) {
    const labels = {
      return: `Mark "${issue.book_title}" as returned${issue.user_name ? ` by ${issue.user_name}` : ''}? Any overdue fine will be calculated automatically.`,
      renew: `Renew "${issue.book_title}"? The due date will be extended if the library allows it.`
    };
    if (!window.confirm(labels[action])) return;
    setBusyId(issue.id);
    try {
      const data = await api(`/issues/${issue.id}/${action}`, { method: 'POST', body: {} });
      const fine = pick(data, ['fine_amount', 'fine'], null);
      if (action === 'return') {
        notify(fine !== null && Number(fine) > 0
          ? `Returned. Overdue fine of ${fmtMoney(fine)} has been recorded.`
          : 'Returned on time — fine ₹0. 🎉');
      } else {
        notify('Renewed successfully. Check the new due date below.');
      }
      load();
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusyId(null); }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>🔁 {admin ? 'Issue & return management' : 'My books'}</h1>
          <p>{admin ? 'Issue books at the desk, record returns and monitor overdue items.' : 'Books you have borrowed, their due dates and renewal options.'}</p>
        </div>
        <button className="btn btn-outline" onClick={load}>↻ Refresh</button>
      </div>

      {admin && (
        <section className="panel highlight-panel">
          <h2>📤 Issue a book</h2>
          <p className="muted">Pick a member and an available title. For reserved books, use <strong>Collect</strong> on the Reservations page instead.</p>
          <form className="inline-form" onSubmit={issueBook}>
            <select required value={issueForm.user_id} onChange={(e) => setIssueForm({ ...issueForm, user_id: e.target.value })} aria-label="Select member">
              <option value="">Select student / faculty…</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.role}) — {u.email}</option>)}
            </select>
            <select required value={issueForm.book_id} onChange={(e) => setIssueForm({ ...issueForm, book_id: e.target.value })} aria-label="Select book">
              <option value="">Select available book…</option>
              {books.map((b) => <option key={b.id} value={b.id}>{b.title} — {b.author} ({b.available_copies} available)</option>)}
            </select>
            <button className="btn btn-primary" disabled={busyId === 'issue-form'}>{busyId === 'issue-form' ? 'Issuing…' : 'Issue book'}</button>
          </form>
          {users.length === 0 && <p className="field-hint">No members loaded yet — members appear here after they register.</p>}
        </section>
      )}

      <div className="toolbar">
        <input className="search-input" placeholder="🔎 Search by book or member…" value={search}
          onChange={(e) => setSearch(e.target.value)} aria-label="Search issues" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="ISSUED">Issued</option>
          <option value="OVERDUE">Overdue</option>
          <option value="RETURNED">Returned</option>
        </select>
        <span className="muted">{issues.length} record(s)</span>
      </div>

      <ErrorBox message={error} onRetry={load} />
      {loading ? <Spinner label="Loading issues…" /> : issues.length === 0 ? (
        <EmptyState icon="📭" title={admin ? 'No issue records found' : 'You have not borrowed any books yet'}
          hint={admin ? 'Try a different search, or issue a book using the form above.' : 'Reserve a book from the catalogue, collect it from the desk, and it will appear here with its due date.'}
          action={!admin && <button className="btn btn-primary btn-sm" onClick={() => go('books')}>Search books</button>} />
      ) : (
        <div className="table-wrap panel">
          <table className="table">
            <thead>
              <tr>
                <th>Book</th>
                {admin && <th>Member</th>}
                <th>Issued</th><th>Due date</th><th>Returned</th><th>Status</th><th>Fine</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => {
                const st = String(issue.status || '').toUpperCase();
                const active = ['ISSUED', 'OVERDUE', 'RENEWED'].includes(st);
                const left = daysUntil(issue.due_date);
                return (
                  <tr key={issue.id}>
                    <td>
                      <strong>{issue.book_title}</strong>
                      <span className="cell-sub">{issue.author || ''}{issue.renewed_count ? ` · renewed ${issue.renewed_count}×` : ''}</span>
                    </td>
                    {admin && <td>{issue.user_name || '—'}<span className="cell-sub">{issue.user_email || ''}</span></td>}
                    <td>{fmtDate(issue.issue_date)}</td>
                    <td>
                      {fmtDate(issue.due_date)}
                      {active && left !== null && (
                        <span className={`cell-sub ${left < 0 ? 'text-danger' : left <= 3 ? 'text-warn' : ''}`}>
                          {left < 0 ? `${Math.abs(left)} day(s) overdue` : left === 0 ? 'Due today' : `${left} day(s) left`}
                        </span>
                      )}
                    </td>
                    <td>{fmtDate(issue.return_date)}</td>
                    <td><Badge value={active && left !== null && left < 0 ? 'OVERDUE' : issue.status} /></td>
                    <td>{fmtMoney(issue.fine_amount || 0)}</td>
                    <td>
                      <div className="row-gap">
                        {active && !admin && (
                          <button className="btn btn-outline btn-sm" disabled={busyId === issue.id} onClick={() => act(issue, 'renew')}>
                            {busyId === issue.id ? '…' : '↻ Renew'}
                          </button>
                        )}
                        {active && admin && (
                          <>
                            <button className="btn btn-primary btn-sm" disabled={busyId === issue.id} onClick={() => act(issue, 'return')}>
                              {busyId === issue.id ? '…' : '↩ Return'}
                            </button>
                            <button className="btn btn-outline btn-sm" disabled={busyId === issue.id} onClick={() => act(issue, 'renew')}>↻ Renew</button>
                          </>
                        )}
                        {!active && <span className="muted">—</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- Reservations ---------------- */
function ReservationsPage({ user, notify, go }) {
  const admin = isAdmin(user);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setItems(asArray(await api(`/reservations${qs({ status })}`))); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [status]);

  useEffect(() => { load(); }, [load]);

  async function act(item, action) {
    const messages = {
      cancel: `Cancel your reservation for "${item.book_title}"?`,
      approve: `Approve ${item.user_name || 'this member'}'s reservation for "${item.book_title}"?`,
      reject: `Reject this reservation for "${item.book_title}"?`,
      collect: `Mark "${item.book_title}" as collected by ${item.user_name || 'the member'}? This issues the book to them and starts the due-date clock.`
    };
    if (!window.confirm(messages[action])) return;
    setBusyId(item.id);
    try {
      if (action === 'collect') {
        await api(`/reservations/${item.id}/collect`, { method: 'POST', body: {} });
        notify(`"${item.book_title}" issued to ${item.user_name || 'the member'}. They can see the due date under My Books.`);
      } else {
        await api(`/reservations/${item.id}/${action}`, { method: 'PATCH', body: {} });
        notify(`Reservation ${action === 'cancel' ? 'cancelled' : `${action}d`} successfully.`);
      }
      load();
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusyId(null); }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>📌 {admin ? 'Reservation requests' : 'My reservations'}</h1>
          <p>{admin
            ? 'Approve requests, then use Collect when the student picks the book up — that issues it to them.'
            : 'Reserve a book in the catalogue, wait for librarian approval, then collect it from the desk before the pickup deadline.'}</p>
        </div>
        <button className="btn btn-outline" onClick={load}>↻ Refresh</button>
      </div>

      {!admin && (
        <div className="alert alert-info">
          <span>Flow: <strong>Search a book → Reserve → Librarian approves → Collect at desk → Due date appears in My Books.</strong></span>
          <button className="btn btn-primary btn-sm" onClick={() => go('books')}>Find a book</button>
        </div>
      )}

      <div className="toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="COLLECTED">Collected</option>
          <option value="REJECTED">Rejected</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <span className="muted">{items.length} reservation(s)</span>
      </div>

      <ErrorBox message={error} onRetry={load} />
      {loading ? <Spinner label="Loading reservations…" /> : items.length === 0 ? (
        <EmptyState icon="📌" title="No reservations here"
          hint={admin ? 'New student reservation requests will appear here for approval.' : 'You have no reservations yet. Search the catalogue and reserve a title.'}
          action={!admin && <button className="btn btn-primary btn-sm" onClick={() => go('books')}>Browse books</button>} />
      ) : (
        <div className="table-wrap panel">
          <table className="table">
            <thead>
              <tr><th>Book</th>{admin && <th>Member</th>}<th>Reserved on</th><th>Pickup deadline</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const st = String(item.status || '').toUpperCase();
                return (
                  <tr key={item.id}>
                    <td><strong>{item.book_title}</strong><span className="cell-sub">{item.author || ''}</span></td>
                    {admin && <td>{item.user_name || '—'}</td>}
                    <td>{fmtDate(item.reservation_date || item.created_at)}</td>
                    <td>{fmtDate(item.pickup_deadline)}</td>
                    <td><Badge value={item.status} /></td>
                    <td>
                      <div className="row-gap">
                        {admin && st === 'PENDING' && (
                          <>
                            <button className="btn btn-primary btn-sm" disabled={busyId === item.id} onClick={() => act(item, 'approve')}>✓ Approve</button>
                            <button className="btn btn-danger-ghost btn-sm" disabled={busyId === item.id} onClick={() => act(item, 'reject')}>Reject</button>
                          </>
                        )}
                        {admin && st === 'APPROVED' && (
                          <button className="btn btn-primary btn-sm" disabled={busyId === item.id} onClick={() => act(item, 'collect')}>
                            {busyId === item.id ? 'Issuing…' : '📤 Collect / Issue'}
                          </button>
                        )}
                        {!admin && ['PENDING', 'APPROVED'].includes(st) && (
                          <button className="btn btn-danger-ghost btn-sm" disabled={busyId === item.id} onClick={() => act(item, 'cancel')}>Cancel</button>
                        )}
                        {admin && ['PENDING', 'APPROVED'].includes(st) && (
                          <button className="btn btn-ghost btn-sm" disabled={busyId === item.id} onClick={() => act(item, 'cancel')}>Cancel</button>
                        )}
                        {!['PENDING', 'APPROVED'].includes(st) && <span className="muted">—</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- Fines ---------------- */
function FinesPage({ user, notify }) {
  const admin = isAdmin(user);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setItems(asArray(await api(`/fines${qs({ status })}`))); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [status]);

  useEffect(() => { load(); }, [load]);

  const unpaidTotal = useMemo(
    () => items.filter((f) => String(f.status).toUpperCase() === 'UNPAID')
      .reduce((sum, f) => sum + Number(f.amount || 0), 0),
    [items]
  );

  async function act(fine, action) {
    const msg = action === 'pay'
      ? `Pay the fine of ${fmtMoney(fine.amount)} for "${fine.book_title}"?`
      : `Waive the ${fmtMoney(fine.amount)} fine${fine.user_name ? ` for ${fine.user_name}` : ''} on "${fine.book_title}"?`;
    if (!window.confirm(msg)) return;
    setBusyId(fine.id);
    try {
      if (action === 'pay') await api(`/fines/${fine.id}/pay`, { method: 'POST', body: {} });
      else await api(`/fines/${fine.id}/waive`, { method: 'PATCH', body: {} });
      notify(action === 'pay' ? `Fine of ${fmtMoney(fine.amount)} paid. Thank you!` : 'Fine waived.');
      load();
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusyId(null); }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>💸 {admin ? 'Overdue fines' : 'My fines'}</h1>
          <p>Fines are calculated automatically for every day a book is returned after its due date. Return on time and the fine stays ₹0.</p>
        </div>
        <button className="btn btn-outline" onClick={load}>↻ Refresh</button>
      </div>

      <div className="stat-grid stat-grid-small">
        <div className="stat-card"><span className="stat-icon">🧾</span>
          <div><strong>{fmtMoney(unpaidTotal)}</strong><span>{admin ? 'Unpaid in this view' : 'Your unpaid total'}</span></div></div>
        <div className="stat-card"><span className="stat-icon">📋</span>
          <div><strong>{items.length}</strong><span>Fine record(s) shown</span></div></div>
      </div>

      <div className="toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="UNPAID">Unpaid</option>
          <option value="PAID">Paid</option>
          <option value="WAIVED">Waived</option>
        </select>
      </div>

      <ErrorBox message={error} onRetry={load} />
      {loading ? <Spinner label="Loading fines…" /> : items.length === 0 ? (
        <EmptyState icon="🎉" title="No fines" hint={admin ? 'No fine records match this filter.' : 'You have no fines. Keep returning books before the due date!'} />
      ) : (
        <div className="table-wrap panel">
          <table className="table">
            <thead>
              <tr><th>Book</th>{admin && <th>Member</th>}<th>Days overdue</th><th>Amount</th><th>Status</th><th>Recorded</th><th>Paid on</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {items.map((fine) => {
                const unpaid = String(fine.status).toUpperCase() === 'UNPAID';
                return (
                  <tr key={fine.id}>
                    <td><strong>{fine.book_title || `Issue #${fine.issue_id}`}</strong></td>
                    {admin && <td>{fine.user_name || '—'}</td>}
                    <td>{fine.days_overdue ?? '—'}</td>
                    <td><strong>{fmtMoney(fine.amount)}</strong></td>
                    <td><Badge value={fine.status} /></td>
                    <td>{fmtDate(fine.created_at)}</td>
                    <td>{fmtDate(fine.paid_at)}</td>
                    <td>
                      <div className="row-gap">
                        {unpaid && !admin && (
                          <button className="btn btn-primary btn-sm" disabled={busyId === fine.id} onClick={() => act(fine, 'pay')}>
                            {busyId === fine.id ? 'Paying…' : `Pay ${fmtMoney(fine.amount)}`}
                          </button>
                        )}
                        {unpaid && admin && (
                          <>
                            <button className="btn btn-primary btn-sm" disabled={busyId === fine.id} onClick={() => act(fine, 'pay')}>Record payment</button>
                            <button className="btn btn-outline btn-sm" disabled={busyId === fine.id} onClick={() => act(fine, 'waive')}>Waive</button>
                          </>
                        )}
                        {!unpaid && <span className="muted">—</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- Users (admin) ---------------- */
function UsersPage({ user, notify }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setItems(asArray(await api(`/users${qs({ search, role })}`))); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [search, role]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  async function patch(target, body, successMsg) {
    setBusyId(target.id);
    try {
      await api(`/users/${target.id}`, { method: 'PATCH', body });
      notify(successMsg);
      load();
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusyId(null); }
  }

  async function deactivate(target) {
    if (!window.confirm(`Deactivate ${target.name} (${target.email})? They will no longer be able to log in.`)) return;
    setBusyId(target.id);
    try {
      await api(`/users/${target.id}`, { method: 'DELETE' });
      notify(`${target.name} has been deactivated.`);
      load();
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusyId(null); }
  }

  const isActive = (u) => u.is_active === true || u.is_active === 1 || u.is_active === '1' || u.is_active === undefined;

  return (
    <div className="page">
      <div className="page-head">
        <div><h1>👥 Members</h1><p>Students, faculty and librarians registered with the library.</p></div>
        <button className="btn btn-outline" onClick={load}>↻ Refresh</button>
      </div>

      <div className="toolbar">
        <input className="search-input" placeholder="🔎 Search name, email or member ID…" value={search}
          onChange={(e) => setSearch(e.target.value)} aria-label="Search users" />
        <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="STUDENT">Students</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Admins</option>
        </select>
        <span className="muted">{items.length} member(s)</span>
      </div>

      <ErrorBox message={error} onRetry={load} />
      {loading ? <Spinner label="Loading members…" /> : items.length === 0 ? (
        <EmptyState icon="👥" title="No members found" hint="Try a different search or role filter." />
      ) : (
        <div className="table-wrap panel">
          <table className="table">
            <thead>
              <tr><th>Member</th><th>Role</th><th>Department / ID</th><th>Phone</th><th>Joined</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {items.map((u) => {
                const active = isActive(u);
                const self = u.id === user.id;
                return (
                  <tr key={u.id}>
                    <td><strong>{u.name}</strong>{self && <span className="muted"> (you)</span>}
                      <span className="cell-sub">{u.email}</span></td>
                    <td>
                      <select className="select-sm" value={u.role} disabled={busyId === u.id || self}
                        aria-label={`Role for ${u.name}`}
                        onChange={(e) => {
                          if (window.confirm(`Change ${u.name}'s role to ${e.target.value}?`)) {
                            patch(u, { role: e.target.value }, `${u.name} is now ${e.target.value}.`);
                          } else load();
                        }}>
                        <option value="STUDENT">STUDENT</option>
                        <option value="FACULTY">FACULTY</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td>{u.department || '—'}<span className="cell-sub">{u.member_id || ''}</span></td>
                    <td>{u.phone || '—'}</td>
                    <td>{fmtDate(u.created_at)}</td>
                    <td><Badge value={active ? 'ACTIVE' : 'INACTIVE'} /></td>
                    <td>
                      <div className="row-gap">
                        {active
                          ? <button className="btn btn-outline btn-sm" disabled={busyId === u.id || self}
                              onClick={() => patch(u, { is_active: false }, `${u.name} deactivated.`)}>Deactivate</button>
                          : <button className="btn btn-primary btn-sm" disabled={busyId === u.id}
                              onClick={() => patch(u, { is_active: true }, `${u.name} reactivated.`)}>Activate</button>}
                        {active && !self && (
                          <button className="btn btn-danger-ghost btn-sm" disabled={busyId === u.id}
                            onClick={() => deactivate(u)}>Delete</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="field-hint">Delete deactivates the account (soft delete) so borrowing and fine history stay intact.</p>
    </div>
  );
}

/* ---------------- Reports (admin) ---------------- */
function downloadCsv(filename, rows) {
  const escape = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const csv = rows.map((r) => r.map(escape).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

function ReportsPage({ notify }) {
  const [state, setState] = useState({ loading: true, summary: null, overdue: [], popular: [], errors: [] });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    const results = await Promise.allSettled([
      api('/reports/summary'), api('/reports/overdue'), api('/reports/popular')
    ]);
    const errors = [];
    const val = (i, fb) => {
      if (results[i].status === 'fulfilled') return results[i].value;
      errors.push(results[i].reason?.message || 'A report could not be loaded.');
      return fb;
    };
    setState({
      loading: false,
      summary: val(0, null),
      overdue: asArray(val(1, []), ['overdue']),
      popular: asArray(val(2, []), ['popular']),
      errors: [...new Set(errors)]
    });
  }, []);

  useEffect(() => { load(); }, [load]);

  if (state.loading) return <Spinner label="Building reports…" />;

  const s = state.summary || {};
  const cards = [
    ['📚', 'Total books', pick(s, ['total_books', 'totalBooks', 'books'], '—')],
    ['📖', 'Total copies', pick(s, ['total_copies', 'totalCopies'], '—')],
    ['✅', 'Available copies', pick(s, ['available_copies', 'availableCopies'], '—')],
    ['👥', 'Members', pick(s, ['total_users', 'totalUsers', 'users'], '—')],
    ['🔁', 'Active issues', pick(s, ['active_issues', 'activeIssues', 'issued_books', 'issuedBooks'], '—')],
    ['⏰', 'Overdue now', pick(s, ['overdue_books', 'overdueBooks', 'overdue_count', 'overdue'], state.overdue.length)],
    ['📌', 'Pending reservations', pick(s, ['pending_reservations', 'pendingReservations'], '—')],
    ['💸', 'Unpaid fines', (() => { const v = pick(s, ['unpaid_fines', 'unpaidFines', 'total_unpaid_fine'], null); return v === null ? '—' : fmtMoney(v); })()],
    ['💰', 'Fines collected', (() => { const v = pick(s, ['collected_fines', 'collectedFines', 'paid_fines', 'total_collected'], null); return v === null ? '—' : fmtMoney(v); })()]
  ];

  function exportOverdue() {
    if (state.overdue.length === 0) { notify('There are no overdue books to export.', 'error'); return; }
    const rows = [
      ['Book', 'Author', 'Member', 'Email', 'Issue date', 'Due date', 'Days overdue', 'Fine (INR)', 'Status'],
      ...state.overdue.map((i) => [
        i.book_title || i.title || '', i.author || '', i.user_name || '', i.user_email || '',
        i.issue_date ? String(i.issue_date).slice(0, 10) : '',
        i.due_date ? String(i.due_date).slice(0, 10) : '',
        i.days_overdue ?? (daysUntil(i.due_date) !== null ? Math.abs(Math.min(daysUntil(i.due_date), 0)) : ''),
        i.fine_amount ?? i.amount ?? 0, i.status || 'OVERDUE'
      ])
    ];
    downloadCsv(`overdue-books-${new Date().toISOString().slice(0, 10)}.csv`, rows);
    notify(`Exported ${state.overdue.length} overdue record(s) to CSV.`);
  }

  return (
    <div className="page">
      <div className="page-head">
        <div><h1>📊 Library reports</h1><p>Collection summary, overdue books and the most-borrowed titles.</p></div>
        <div className="row-gap">
          <button className="btn btn-outline" onClick={load}>↻ Refresh</button>
          <button className="btn btn-primary" onClick={exportOverdue}>⬇ Export overdue CSV</button>
        </div>
      </div>

      {state.errors.length > 0 && <div className="alert alert-warn">Some reports could not be loaded: {state.errors.join(' ')}</div>}

      <div className="stat-grid">
        {cards.map(([icon, label, value]) => (
          <div key={label} className="stat-card"><span className="stat-icon">{icon}</span>
            <div><strong>{value}</strong><span>{label}</span></div></div>
        ))}
      </div>

      <div className="two-col two-col-wide">
        <section className="panel">
          <div className="panel-head"><h2>⏰ Overdue books ({state.overdue.length})</h2></div>
          {state.overdue.length === 0
            ? <EmptyState icon="🎉" title="Nothing is overdue" hint="Every issued book is still within its due date." />
            : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Book</th><th>Member</th><th>Due</th><th>Days late</th><th>Fine</th></tr></thead>
                  <tbody>
                    {state.overdue.map((i, idx) => (
                      <tr key={i.id || idx}>
                        <td><strong>{i.book_title || i.title}</strong><span className="cell-sub">{i.author || ''}</span></td>
                        <td>{i.user_name || '—'}<span className="cell-sub">{i.user_email || ''}</span></td>
                        <td>{fmtDate(i.due_date)}</td>
                        <td className="text-danger"><strong>{i.days_overdue ?? Math.abs(daysUntil(i.due_date) || 0)}</strong></td>
                        <td>{fmtMoney(i.fine_amount ?? i.amount ?? 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
        </section>

        <section className="panel">
          <div className="panel-head"><h2>🔥 Most popular books</h2></div>
          {state.popular.length === 0
            ? <EmptyState icon="🌱" title="No borrowing data yet" hint="Popular titles appear once books are issued." />
            : (
              <ol className="mini-list ranked">
                {state.popular.map((b, idx) => (
                  <li key={b.id || b.book_id || idx}>
                    <span className="rank">{idx + 1}</span>
                    <div><strong>{b.title || b.book_title}</strong><span>{b.author || ''}{b.category_name ? ` · ${b.category_name}` : ''}</span></div>
                    <span className="muted">{pick(b, ['issue_count', 'times_issued', 'borrow_count', 'count', 'total_issues'], '—')} issues</span>
                  </li>
                ))}
              </ol>
            )}
        </section>
      </div>
    </div>
  );
}

/* ---------------- Profile ---------------- */
function ProfilePage({ user, notify, onUserChange }) {
  const [form, setForm] = useState({
    name: user.name || '', phone: user.phone || '', department: user.department || ''
  });
  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm: '' });
  const [busy, setBusy] = useState('');

  async function saveProfile(e) {
    e.preventDefault();
    setBusy('profile');
    try {
      const data = await api('/users/me', { method: 'PATCH', body: form });
      const updated = { ...user, ...(data?.user || data || {}), ...form };
      storeAuth(getToken(), updated);
      onUserChange(updated);
      notify('Profile updated.');
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusy(''); }
  }

  async function changePassword(e) {
    e.preventDefault();
    if (pw.new_password !== pw.confirm) { notify('New password and confirmation do not match.', 'error'); return; }
    if (pw.new_password.length < 6) { notify('New password must be at least 6 characters.', 'error'); return; }
    setBusy('password');
    try {
      await api('/users/me/change-password', {
        method: 'POST',
        body: { current_password: pw.current_password, new_password: pw.new_password }
      });
      setPw({ current_password: '', new_password: '', confirm: '' });
      notify('Password changed successfully.');
    } catch (err) { notify(err.message, 'error'); }
    finally { setBusy(''); }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div><h1>👤 My profile</h1><p>Your library membership details.</p></div>
      </div>

      <section className="panel profile-head">
        <div className="avatar">{(user.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</div>
        <div>
          <h2>{user.name}</h2>
          <p className="muted">{user.email}</p>
          <div className="row-gap">
            <Badge value={user.role} />
            {user.member_id && <span className="chip-static">ID: {user.member_id}</span>}
            {user.department && <span className="chip-static">{user.department}</span>}
            {user.created_at && <span className="chip-static">Member since {fmtDate(user.created_at)}</span>}
          </div>
        </div>
      </section>

      <div className="two-col">
        <section className="panel">
          <h2>Edit details</h2>
          <form className="form" onSubmit={saveProfile}>
            <Field label="Full name">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <Field label="Email (cannot be changed)">
              <input value={user.email} disabled />
            </Field>
            <Field label="Phone">
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 …" />
            </Field>
            <Field label="Department">
              <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </Field>
            <button className="btn btn-primary" disabled={busy === 'profile'}>
              {busy === 'profile' ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Change password</h2>
          <form className="form" onSubmit={changePassword}>
            <Field label="Current password">
              <input type="password" required autoComplete="current-password" value={pw.current_password}
                onChange={(e) => setPw({ ...pw, current_password: e.target.value })} />
            </Field>
            <Field label="New password">
              <input type="password" required autoComplete="new-password" value={pw.new_password}
                onChange={(e) => setPw({ ...pw, new_password: e.target.value })} placeholder="Minimum 6 characters" />
            </Field>
            <Field label="Confirm new password">
              <input type="password" required autoComplete="new-password" value={pw.confirm}
                onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
            </Field>
            <button className="btn btn-primary" disabled={busy === 'password'}>
              {busy === 'password' ? 'Changing…' : 'Change password'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

/* ---------------- App shell ---------------- */
const NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { key: 'books', label: 'Books', icon: '📚' },
  { key: 'issues', label: 'My Books', adminLabel: 'Issues & Returns', icon: '🔁' },
  { key: 'reservations', label: 'Reservations', icon: '📌' },
  { key: 'fines', label: 'Fines', icon: '💸' },
  { key: 'users', label: 'Members', icon: '👥', adminOnly: true },
  { key: 'reports', label: 'Reports', icon: '📊', adminOnly: true },
  { key: 'profile', label: 'Profile', icon: '👤' }
];

export default function App() {
  const [user, setUser] = useState(() => (getToken() ? getStoredUser() : null));
  const [checking, setChecking] = useState(() => Boolean(getToken()));
  const [view, setView] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const { toasts, push } = useToasts();

  const notify = useCallback((message, type = 'success') => push(message, type), [push]);

  useEffect(() => {
    if (!getToken()) { setChecking(false); return; }
    (async () => {
      try {
        const data = await api('/auth/me');
        const me = data?.user || data;
        if (me?.id || me?.email) {
          setUser(me);
          storeAuth(getToken(), me);
        }
      } catch (err) {
        if (err.status === 401 || err.status === 403) {
          clearAuth();
          setUser(null);
        }
        // If the backend is simply offline, keep the stored session so the UI still renders.
      } finally { setChecking(false); }
    })();
  }, []);

  const go = useCallback((next) => { setView(next); setMenuOpen(false); window.scrollTo({ top: 0 }); }, []);

  function logout() {
    clearAuth();
    setUser(null);
    setView('dashboard');
    notify('You have been logged out.');
  }

  if (checking && !user) {
    return (<><Toasts toasts={toasts} /><div className="center-screen"><Spinner label="Restoring your session…" /></div></>);
  }

  if (!user) {
    return (<><Toasts toasts={toasts} /><AuthScreens onAuthed={(u) => { setUser(u); setView('dashboard'); }} notify={notify} /></>);
  }

  const admin = isAdmin(user);
  const navItems = NAV.filter((n) => !n.adminOnly || admin);
  const activeView = navItems.some((n) => n.key === view) ? view : 'dashboard';

  return (
    <div className="shell">
      <Toasts toasts={toasts} />
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand"><span className="brand-mark">📖</span> LibraManage</div>
        <nav className="side-nav">
          {navItems.map((item) => (
            <button key={item.key} className={activeView === item.key ? 'side-link active' : 'side-link'}
              onClick={() => go(item.key)}>
              <span aria-hidden="true">{item.icon}</span>
              {admin && item.adminLabel ? item.adminLabel : item.label}
            </button>
          ))}
        </nav>
        <div className="side-user">
          <div className="avatar avatar-sm">{(user.name || '?').slice(0, 1).toUpperCase()}</div>
          <div className="side-user-meta">
            <strong>{user.name}</strong>
            <span>{user.role} · {user.email}</span>
          </div>
        </div>
        <button className="btn btn-outline btn-block" onClick={logout}>Log out</button>
      </aside>
      {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">☰</button>
          <span className="topbar-title">
            {navItems.find((n) => n.key === activeView)?.icon}{' '}
            {admin && navItems.find((n) => n.key === activeView)?.adminLabel
              ? navItems.find((n) => n.key === activeView).adminLabel
              : navItems.find((n) => n.key === activeView)?.label}
          </span>
          <span className="topbar-user"><Badge value={user.role} /> {user.name}</span>
        </header>
        <main className="content">
          {activeView === 'dashboard' && <DashboardPage user={user} notify={notify} go={go} />}
          {activeView === 'books' && <BooksPage user={user} notify={notify} go={go} />}
          {activeView === 'issues' && <IssuesPage user={user} notify={notify} go={go} />}
          {activeView === 'reservations' && <ReservationsPage user={user} notify={notify} go={go} />}
          {activeView === 'fines' && <FinesPage user={user} notify={notify} />}
          {activeView === 'users' && admin && <UsersPage user={user} notify={notify} />}
          {activeView === 'reports' && admin && <ReportsPage notify={notify} />}
          {activeView === 'profile' && <ProfilePage user={user} notify={notify} onUserChange={setUser} />}
        </main>
        <footer className="app-foot">LibraManage · Digital Library Management · Capstone Project</footer>
      </div>
    </div>
  );
}
