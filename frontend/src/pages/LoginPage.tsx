import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const { login } = useAuth();
  const nav = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(username, password)) { nav('/'); }
    else { setError('Invalid credentials'); }
  };

  const inp = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0,255,136,0.15)', borderRadius: 8, padding: '10px 14px', fontFamily: '"Courier New",monospace', fontSize: 12, color: '#ddeee6', outline: 'none', width: '100%' } as React.CSSProperties;

  return (
    <div style={{ minHeight: '100vh', background: '#05080f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 360, background: 'rgba(7,9,15,0.9)', border: '1px solid rgba(0,255,136,0.12)', borderRadius: 16, padding: 36 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🛡️</div>
          <div style={{ fontFamily: '"Courier New",monospace', fontSize: 20, fontWeight: 700, color: '#00ff88', letterSpacing: '0.05em' }}>PHISHGUARD AI</div>
          <div style={{ fontFamily: '"Courier New",monospace', fontSize: 9, color: 'rgba(0,255,136,0.4)', letterSpacing: '0.2em', marginTop: 4 }}>SECURE LOGIN</div>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div style={{ fontFamily: '"Courier New",monospace', fontSize: 8, color: 'rgba(150,180,160,0.5)', letterSpacing: '0.15em', marginBottom: 6 }}>USERNAME</div>
            <input style={inp} value={username} onChange={e => setUsername(e.target.value)} placeholder="admin" autoComplete="off"/>
          </div>
          <div>
            <div style={{ fontFamily: '"Courier New",monospace', fontSize: 8, color: 'rgba(150,180,160,0.5)', letterSpacing: '0.15em', marginBottom: 6 }}>PASSWORD</div>
            <input style={inp} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"/>
          </div>
          {error && <div style={{ fontFamily: '"Courier New",monospace', fontSize: 10, color: '#ef4444', textAlign: 'center' }}>{error}</div>}
          <button type="submit" style={{ marginTop: 8, background: '#00ff88', color: '#05080f', border: 'none', borderRadius: 8, padding: '12px', cursor: 'pointer', fontFamily: '"Courier New",monospace', fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', transition: 'all 0.2s' }}>
            LOGIN →
          </button>
        </form>

        <div style={{ marginTop: 24, padding: '12px 14px', background: 'rgba(0,255,136,0.04)', border: '1px solid rgba(0,255,136,0.1)', borderRadius: 8 }}>
          <div style={{ fontFamily: '"Courier New",monospace', fontSize: 8, color: 'rgba(0,255,136,0.5)', letterSpacing: '0.15em', marginBottom: 6 }}>DEMO CREDENTIALS</div>
          <div style={{ fontFamily: '"Courier New",monospace', fontSize: 10, color: 'rgba(200,220,210,0.6)', lineHeight: 1.8 }}>
            admin / admin123<br/>analyst / analyst123
          </div>
        </div>
      </div>
    </div>
  );
};
