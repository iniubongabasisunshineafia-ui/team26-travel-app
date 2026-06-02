import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Itinerary from './pages/Itinerary';
import './App.css';

const API = 'http://localhost:5000';

function App() {
  const [page, setPage]           = useState('dashboard');
  const [activeTrip, setActiveTrip] = useState(null);
  const [loading, setLoading]     = useState(true);

  // ── Single source of truth for active trip ─────────────────────────────
  const refreshTrip = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/api/trips`);
      setActiveTrip(data.length > 0 ? data[0] : null);
    } catch (err) {
      console.error('Failed to load trips:', err);
      setActiveTrip(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refreshTrip(); }, [refreshTrip]);

  return (
    <div className="app">
      {/* ── HEADER ─────────────────────────────────────────── */}
      <header className="header">
        <div className="header-top">
          <span className="app-name">akhuttrips</span>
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