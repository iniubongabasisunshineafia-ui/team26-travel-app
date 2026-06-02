import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

function Dashboard({ API, activeTrip, refreshTrip }) {
  const [crew, setCrew]             = useState([]);
  const [trips, setTrips]           = useState([]);
  const [balances, setBalances]     = useState([]);
  const [recent, setRecent]         = useState([]);
  const [showManage, setShowManage] = useState(false);
  const [newTrip, setNewTrip]       = useState('');
  const [newMember, setNewMember]   = useState('');
  const [loading, setLoading]       = useState(true);

  // ── LOAD ───────────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    try {
      const [usersRes, tripsRes] = await Promise.all([
        axios.get(`${API}/api/users`),
        axios.get(`${API}/api/trips`),
      ]);

      const users    = usersRes.data;
      const allTrips = tripsRes.data;
      setCrew(users);
      setTrips(allTrips);

      const trip = allTrips[0] || null;
      if (trip) {
        const { data: exps } = await axios.get(
          `${API}/api/expenses/trip/${trip._id}`
        );

        // recent = latest 4 expenses
        setRecent(exps.slice(0, 4));

        // debt math — equal split
        const total     = exps.reduce((sum, e) => sum + e.amount, 0);
        const perPerson = users.length > 0 ? total / users.length : 0;

        const bal = {};
        users.forEach((u) => { bal[u._id] = { name: u.name, value: -perPerson }; });
        exps.forEach((e) => {
          if (e.payer && bal[e.payer._id]) {
            bal[e.payer._id].value += e.amount;
          }
        });
        setBalances(Object.values(bal));
      } else {
        setBalances([]);
        setRecent([]);
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  }, [API]);

  useEffect(() => { load(); }, [load]);

  // ── HANDLERS ───────────────────────────────────────────────────────────────
  const handleAddTrip = async (e) => {
    e.preventDefault();
    if (!newTrip.trim()) return;
    try {
      await axios.post(`${API}/api/trips/add`, { title: newTrip.trim() });
      setNewTrip('');
      await refreshTrip();
      await load();
    } catch (err) {
      alert('Failed to add trip. Is your server running?');
    }
  };

  const handleCompleteTrip = async (id) => {
    if (!window.confirm('Mark this trip as complete? This removes all its data.')) return;
    await axios.delete(`${API}/api/trips/${id}`);
    await refreshTrip();
    await load();
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newMember.trim()) return;
    try {
      await axios.post(`${API}/api/users/add`, { name: newMember.trim() });
      setNewMember('');
      load();
    } catch (err) {
      alert('Failed to add member. Is your server running?');
    }
  };

  const handleRemoveMember = async (id) => {
    await axios.delete(`${API}/api/users/${id}`);
    load();
  };

  if (loading) return <div className="section"><p className="empty">loading...</p></div>;

  return (
    <div>

      {/* ── TRIPS & CREW ───────────────────────────────────────────────────── */}
      <div className="section" style={{ paddingBottom: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span className="section-label" style={{ margin: 0 }}>trips & crew</span>
          <button className="btn-text" onClick={() => setShowManage(!showManage)}>
            {showManage ? 'close' : 'manage'}
          </button>
        </div>

        {showManage && (
          <div className="manage-panel">
            <div className="manage-label">new trip</div>
            <form onSubmit={handleAddTrip} className="input-row" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
              <input className="input" value={newTrip} onChange={(e) => setNewTrip(e.target.value)} placeholder="trip name..." />
              <button className="btn" type="submit">add</button>
            </form>

            <div className="divider" />

            <div className="manage-label">add crew member</div>
            <form onSubmit={handleAddMember} className="input-row" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
              <input className="input" value={newMember} onChange={(e) => setNewMember(e.target.value)} placeholder="name..." />
              <button className="btn" type="submit">add</button>
            </form>
          </div>
        )}

        {trips.length === 0
          ? <p className="empty">no trips yet — use manage to add one</p>
          : trips.map((t) => (
            <div className="row" key={t._id}>
              <span className="row-label">{t.title}</span>
              <button className="btn-complete" onClick={() => handleCompleteTrip(t._id)}>complete</button>
            </div>
          ))
        }
      </div>

      <div className="divider" style={{ margin: '16px 24px' }} />

      {/* ── WHO OWES WHAT ──────────────────────────────────────────────────── */}
      <div className="section" style={{ paddingTop: 0 }}>
        <p className="section-label">who owes what</p>
        {!activeTrip
          ? <p className="empty">start a trip to track expenses</p>
          : balances.length === 0
            ? <p className="empty">add crew & log expenses to see balances</p>
            : balances.map(({ name, value }) => (
              <div className="row" key={name}>
                <span className="row-label" style={{ textTransform: 'lowercase' }}>{name}</span>
                <span className={`row-value ${value >= 0 ? 'positive' : 'negative'}`}>
                  {value >= 0 ? `is owed ₦${value.toFixed(0)}` : `owes ₦${Math.abs(value).toFixed(0)}`}
                </span>
              </div>
            ))
        }
      </div>

      <div className="divider" style={{ margin: '0 24px' }} />

      {/* ── RECENT TRANSACTIONS ────────────────────────────────────────────── */}
      <div className="section">
        <p className="section-label">recent transactions</p>
        {recent.length === 0
          ? <p className="empty">no transactions yet</p>
          : recent.map((ex) => (
            <div className="row" key={ex._id}>
              <div style={{ flex: 1 }}>
                <div className="row-label">{ex.description}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontFamily: 'DM Mono, monospace', marginTop: '2px' }}>
                  {ex.payer?.name || 'unknown'} paid
                </div>
              </div>
              <span className="row-value">₦{ex.amount.toLocaleString()}</span>
            </div>
          ))
        }
      </div>

      <div className="divider" style={{ margin: '0 24px' }} />

      {/* ── THE CREW ───────────────────────────────────────────────────────── */}
      <div className="section">
        <p className="section-label">the crew</p>
        {crew.length === 0
          ? <p className="empty">no crew yet</p>
          : crew.map((p) => (
            <div className="row" key={p._id}>
              <span className="row-label" style={{ textTransform: 'lowercase' }}>{p.name}</span>
              <button className="btn-ghost" onClick={() => handleRemoveMember(p._id)}>×</button>
            </div>
          ))
        }
      </div>

    </div>
  );
}

export default Dashboard;