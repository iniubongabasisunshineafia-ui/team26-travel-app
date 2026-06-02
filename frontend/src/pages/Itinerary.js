import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

function Itinerary({ API, activeTrip }) {
  const [items, setItems]     = useState([]);
  const [event, setEvent]     = useState('');
  const [time, setTime]       = useState('');
  const [loading, setLoading] = useState(true);

  // ── LOAD DATA ──────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    if (!activeTrip) { setLoading(false); return; }
    try {
      const { data } = await axios.get(
        `${API}/api/itinerary/trip/${activeTrip._id}`
      );
      setItems(data);
    } catch (err) {
      console.error('Itinerary load error:', err);
    } finally {
      setLoading(false);
    }
  }, [API, activeTrip]);

  useEffect(() => { load(); }, [load]);

  // ── ADD ITEM ───────────────────────────────────────────────────────────────
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!event.trim() || !activeTrip) return;

    await axios.post(`${API}/api/itinerary/add`, {
      event: event.trim(),
      time: time.trim(),
      trip: activeTrip._id,
    });

    setEvent('');
    setTime('');
    load();
  };

  // ── DELETE ITEM ────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    await axios.delete(`${API}/api/itinerary/${id}`);
    load();
  };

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
      {/* ── ADD EVENT FORM ───────────────────────────────────────────────── */}
      <div className="section">
        <p className="section-label">add event</p>
        <form className="expense-form" onSubmit={handleAdd}>
          <input
            className="input"
            value={event}
            onChange={(e) => setEvent(e.target.value)}
            placeholder="what's happening?"
            required
          />
          <input
            className="input"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            placeholder="time / date (optional)"
          />
          <button className="btn" type="submit">add to plan</button>
        </form>
      </div>

      {/* ── ITINERARY LIST ───────────────────────────────────────────────── */}
      <div className="section" style={{ paddingTop: 0 }}>
        <p className="section-label">the plan</p>

        {loading ? (
          <p className="empty">loading...</p>
        ) : items.length === 0 ? (
          <p className="empty">nothing planned yet</p>
        ) : (
          items.map((item, i) => (
            <div className="row" key={item._id}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flex: 1 }}>
                <span style={{
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.7rem',
                  color: 'var(--text-dim)',
                  minWidth: '20px',
                }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <div className="row-label">{item.event}</div>
                  {item.time && (
                    <div style={{
                      fontSize: '0.75rem',
                      color: 'var(--text-dim)',
                      fontFamily: 'DM Mono, monospace',
                      marginTop: '2px',
                    }}>
                      {item.time}
                    </div>
                  )}
                </div>
              </div>
              <button className="btn-ghost" onClick={() => handleDelete(item._id)}>×</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Itinerary;