import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Itinerary from './pages/Itinerary';
import './App.css';

const API = '';

function App() {
  // ── AUTH STATE ─────────────────────────────────────────────────────────────
  const [user, setUser]           = useState(null);
  const [authMode, setAuthMode]   = useState('login'); // toggles between login and register
  const [authError, setAuthError] = useState('');
  const [form, setForm]           = useState({ name: '', username: '', age: '', password: '', hint: '' });

  // ── APP STATE ──────────────────────────────────────────────────────────────
  const [page, setPage]             = useState('dashboard');
  const [activeTrip, setActiveTrip] = useState(null);
  const [loading, setLoading]       = useState(true);

  // ── LOAD ACTIVE TRIP ───────────────────────────────────────────────────────
  const refreshTrip = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/api/trips`);
      setActiveTrip(data.length > 0 ? data[0] : null);
    } catch (err) {
      console.error('failed to load trips:', err);
      setActiveTrip(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { 
    if (user) refreshTrip(); 
  }, [refreshTrip, user]);

  // ── AUTH HANDLERS ──────────────────────────────────────────────────────────
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const endpoint = authMode === 'register' ? '/api/users/register' : '/api/users/login';
      const payload = authMode === 'register'
        ? { name: form.name, username: form.username, age: Number(form.age), password: form.password, passwordHint: form.hint }
        : { username: form.username, password: form.password };

      const { data } = await axios.post(`${API}${endpoint}`, payload);
      setUser(data.user); // logs the user in!
      setForm({ name: '', username: '', age: '', password: '', hint: '' }); // clears form
    } catch (err) {
      setAuthError(err.response?.data?.error || 'authentication failed');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setPage('dashboard');
  };

  // ── RENDER: UNAUTHENTICATED (LOGIN/REGISTER SCREEN) ────────────────────────
  if (!user) {
    return (
      <div className="app">
        <header className="header">
          <div className="header-top">
            <span className="app-name">akhuttrips</span>
          </div>
          <div className="trip-name no-trip">welcome to the crew</div>
        </header>

        <div className="section" style={{ marginTop: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span className="section-label" style={{ margin: 0 }}>
              {authMode === 'login' ? 'sign in' : 'register'}
            </span>
            <button className="btn-text" onClick={() => {
              setAuthMode(authMode === 'login' ? 'register' : 'login');
              setAuthError('');
            }}>
              {authMode === 'login' ? 'create account' : 'have an account?'}
            </button>
          </div>

          {authError && <p className="empty" style={{ color: '#ff4d4d', marginBottom: '16px', textAlign: 'left' }}>{authError}</p>}

          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {authMode === 'register' && (
              <>
                <input className="input" placeholder="full name..." value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                <input className="input" type="number" placeholder="age (17+)..." value={form.age} onChange={e => setForm({...form, age: e.target.value})} required />
              </>
            )}
            <input className="input" placeholder="username..." value={form.username} onChange={e => setForm({...form, username: e.target.value})} required />
            <input className="input" type="password" placeholder="password..." value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
            {authMode === 'register' && (
              <input className="input" placeholder="password hint (e.g. favourite food)..." value={form.hint} onChange={e => setForm({...form, hint: e.target.value})} required />
            )}
            <button className="btn" type="submit" style={{ marginTop: '8px' }}>
              {authMode === 'login' ? 'enter' : 'join crew'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ── RENDER: AUTHENTICATED (MAIN APP) ───────────────────────────────────────
  return (
    <div className="app">
      {/* ── HEADER ─────────────────────────────────────────── */}
      <header className="header">
        <div className="header-top">
          <span className="app-name">akhuttrips</span>
          <button className="btn-text" onClick={handleLogout}>logout</button>
        </div>
        <div className={`trip-name ${!activeTrip ? 'no-trip' : ''}`}>
          {loading ? '...' : activeTrip ? activeTrip.title : 'no active trip'}
        </div>
      </header>

      {/* ── PAGES ──────────────────────────────────────────── */}
      {page === 'dashboard' && (
        <Dashboard
          API={API}
          activeTrip={activeTrip}
          refreshTrip={refreshTrip}
        />
      )}
      {page === 'expenses' && (
        <Expenses API={API} activeTrip={activeTrip} />
      )}
      {page === 'itinerary' && (
        <Itinerary API={API} activeTrip={activeTrip} />
      )}

      {/* ── BOTTOM NAV ─────────────────────────────────────── */}
      <nav className="nav">
        <button
          className={`nav-btn ${page === 'dashboard' ? 'active' : ''}`}
          onClick={() => setPage('dashboard')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
          home
        </button>

        <button
          className={`nav-btn ${page === 'expenses' ? 'active' : ''}`}
          onClick={() => setPage('expenses')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v10M9 9.5c0-1.1.9-2 2-2h2a2 2 0 0 1 0 4h-2a2 2 0 0 0 0 4h2a2 2 0 0 0 2-2" />
          </svg>
          expenses
        </button>

        <button
          className={`nav-btn ${page === 'itinerary' ? 'active' : ''}`}
          onClick={() => setPage('itinerary')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          itinerary
        </button>
      </nav>
    </div>
  );
}

export default App;