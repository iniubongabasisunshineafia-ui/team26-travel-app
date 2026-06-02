import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

function Expenses({ API, activeTrip, user }) {
  const [expenses, setExpenses] = useState([]);
  const [crew, setCrew]         = useState([]);
  const [desc, setDesc]         = useState('');
  const [amount, setAmount]     = useState('');
  const [payer, setPayer]       = useState('');
  const [loading, setLoading]   = useState(true);

  // ── LOAD DATA ──────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    if (!user) return;
    try {
      // ONLY FETCH YOUR SPECIFIC CREW
      const [usersRes] = await Promise.all([
        axios.get(`${API}/api/users/crew/${user.id}`),
      ]);
      setCrew(usersRes.data);

      if (activeTrip) {
        const { data: exps } = await axios.get(
          `${API}/api/expenses/trip/${activeTrip._id}`
        );
        setExpenses(exps);
      }
    } catch (err) {
      console.error('Expenses load error:', err);
    } finally {
      setLoading(false);
    }
  }, [API, activeTrip, user]);

  useEffect(() => { load(); }, [load]);

  // ── ADD EXPENSE ────────────────────────────────────────────────────────────
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!desc.trim() || !amount || !payer || !activeTrip) return;

    await axios.post(`${API}/api/expenses/add`, {
      description: desc.trim(),
      amount: parseFloat(amount),
      payer,
      trip: activeTrip._id,
    });

    setDesc('');
    setAmount('');
    setPayer('');
    load();
  };

  // ── DELETE EXPENSE ─────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    await axios.delete(`${API}/api/expenses/${id}`);
    load();
  };

  // ── TOTAL ──────────────────────────────────────────────────────────────────
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  // ── RENDER ─────────────────────────────────────────────────────────────────
  if (!activeTrip) {
    return (
      <div className="no-trip-banner">
        no active trip<br />
        go to home → manage → add a trip first
      </div>
    );
  }

  return (
    <div>
      {/* ── ADD EXPENSE FORM ─────────────────────────────────────────────── */}
      <div className="section">
        <p className="section-label">log expense</p>
        <form className="expense-form" onSubmit={handleAdd}>
          <input
            className="input"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="what was this for?"
            required
          />
          <input
            className="input"
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="amount (₦)"
            required
          />
          <select
            className="input"
            value={payer}
            onChange={(e) => setPayer(e.target.value)}
            required
          >
            <option value="">who paid?</option>
            {crew.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <button className="btn" type="submit">split it</button>
        </form>
      </div>

      {/* ── RECENT TRANSACTIONS ─────────────────────────────────────────── */}
      <div className="section" style={{ paddingTop: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '16px' }}>
          <p className="section-label" style={{ margin: 0 }}>recent transactions</p>
          {expenses.length > 0 && (
            <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
              ₦{total.toLocaleString()} total
            </span>
          )}
        </div>

        {loading ? (
          <p className="empty">loading...</p>
        ) : expenses.length === 0 ? (
          <p className="empty">no expenses yet</p>
        ) : (
          expenses.map((ex) => (
            <div className="row" key={ex._id}>
              <div style={{ flex: 1 }}>
                <div className="row-label" style={{ marginBottom: '2px' }}>
                  {ex.description}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'DM Mono, monospace' }}>
                  paid by {ex.payer?.name || 'unknown'}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span className="row-value">₦{ex.amount.toLocaleString()}</span>
                <button className="btn-ghost" onClick={() => handleDelete(ex._id)}>×</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Expenses;