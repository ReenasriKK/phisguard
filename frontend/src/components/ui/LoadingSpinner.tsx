import React, { useState, useEffect } from 'react';

const MESSAGES = ['INITIALIZING ML ENGINE...','EXTRACTING URL FEATURES...','RUNNING HEURISTIC ANALYSIS...','COMPUTING THREAT SCORE...','FINALIZING RESULTS...'];

export const LoadingSpinner: React.FC = () => {
  const [msg, setMsg] = useState(0);
  useEffect(() => { const t = setInterval(() => setMsg(m => (m + 1) % MESSAGES.length), 900); return () => clearInterval(t); }, []);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 24px', gap: 28 }}>
      <div style={{ position: 'relative', width: 80, height: 80 }}>
        {[80, 60, 40].map((size, i) => (
          <div key={i} style={{ position: 'absolute', inset: (80 - size) / 2, borderRadius: '50%', border: `2px solid transparent`, borderTopColor: ['#00ff88','rgba(0,255,136,0.4)','rgba(0,255,136,0.15)'][i], animation: `spin ${[1, 1.5, 2][i]}s linear infinite` }}/>
        ))}
      </div>
      <div style={{ fontFamily: '"Courier New",monospace', fontSize: 10, color: 'rgba(0,255,136,0.7)', letterSpacing: '0.15em', textAlign: 'center', minHeight: 20 }}>
        {MESSAGES[msg]}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};
