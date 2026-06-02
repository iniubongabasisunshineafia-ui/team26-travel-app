import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar() {
  const location = useLocation();

  const navStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 0',
    marginBottom: '40px',
    borderBottom: '1px solid #222'
  };

  const linkStyle = (path) => ({
    color: location.pathname === path ? '#fff' : '#666',
    textDecoration: 'none',
    marginLeft: '20px',
    fontSize: '0.9rem',
    letterSpacing: '1px',
    transition: 'color 0.3s ease'
  });

  return (
    <nav style={navStyle}>
      <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontSize: '1.2rem', fontWeight: '500', letterSpacing: '-1px' }}>
        akhuttrips.
      </Link>
      <div>
        <Link to="/" style={linkStyle('/')}>dashboard</Link>
        <Link to="/expenses" style={linkStyle('/expenses')}>expenses</Link>
        <Link to="/itinerary" style={linkStyle('/itinerary')}>itinerary</Link>
      </div>
    </nav>
  );
}

export default Navbar;