import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const nav  = useNavigate();
  const loc  = useLocation();
  const [drop, setDrop] = useState(false);

  const links = [
    { path: '/',          label: 'SCANNER'   },
    { path: '/dashboard', label: 'DASHBOARD' },
    { path: '/history',   label: 'HISTORY'   },
  ];

  return (
    <nav style={{ background: 'rgba(7,9,15,0.95)', borderBottom: '1px solid rgba(0,255,136,0.1)', padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(10px)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z" fill="rgba(0,255,136,0.12)" stroke="#00ff88" strokeWidth="1.5"/>
            <path d="M9 12l2 2 4-4" stroke="#00ff88" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <div style={{ fontFamily: '"Courier New",monospace', fontSize: 13, color: '#00ff88', letterSpacing: '0.05em', fontWeight: 700 }}>PHISHGUARD</div>
          <div style={{ fontFamily: '"Courier New",monospace', fontSize: 8, color: 'rgba(0,255,136,0.4)', letterSpacing: '0.18em' }}>AI DETECTION</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4 }}>
        {links.map(l => (
          <button key={l.path} onClick={() => nav(l.path)} style={{ background: loc.pathname === l.path ? 'rgba(0,255,136,0.1)' : 'transparent', border: loc.pathname === l.path ? '1px solid rgba(0,255,136,0.25)' : '1px solid transparent', borderRadius: 7, padding: '6px 14px', cursor: 'pointer', fontFamily: '"Courier New",monospace', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: loc.pathname === l.path ? '#00ff88' : 'rgba(150,180,160,0.5)', transition: 'all 0.2s' }}>
            {l.label}
          </button>
        ))}
      </div>

      <div style={{ position: 'relative' }}>
        <button onClick={() => setDrop(!drop)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.15)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer' }}>
          <div style={{ width: 26, height: 26, background: '#00ff88', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Courier New",monospace', fontSize: 11, fontWeight: 700, color: '#05080f' }}>
            {user?.username[0].toUpperCase()}
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontFamily: '"Courier New",monospace', fontSize: 10, color: '#ddeee6', fontWeight: 700 }}>{user?.username}</div>
            <div style={{ fontFamily: '"Courier New",monospace', fontSize: 8, color: '#00ff88', letterSpacing: '0.1em' }}>{user?.role?.toUpperCase()}</div>
          </div>
        </button>
        {drop && (
          <div style={{ position: 'absolute', top: '110%', right: 0, background: 'rgba(7,9,15,0.98)', border: '1px solid rgba(0,255,136,0.15)', borderRadius: 8, overflow: 'hidden', minWidth: 140, zIndex: 200 }}>
            <button onClick={() => { logout(); nav('/login'); setDrop(false); }} style={{ width: '100%', padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: '"Courier New",monospace', fontSize: 10, color: '#ef4444', textAlign: 'left', letterSpacing: '0.08em' }}>
              ⏻ LOGOUT
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};
