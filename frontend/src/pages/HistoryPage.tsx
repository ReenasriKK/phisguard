import React, { useEffect, useState } from 'react';
import { HistoryEntry } from '../types';
import { formatDate, truncateUrl } from '../utils/formatters';
import { getScanHistory } from '../services/api';

const Badge = ({ status }: { status: string }) => {
  const c: Record<string,any> = {
    safe:       { color: '#00ff88', bg: 'rgba(0,255,136,0.08)', border: 'rgba(0,255,136,0.2)',  text: '✓ SAFE'       },
    suspicious: { color: '#fbbf24', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.2)', text: '⚠ SUSPICIOUS' },
    phishing:   { color: '#ef4444', bg: 'rgba(239,68,68,0.08)',  border: 'rgba(239,68,68,0.2)',  text: '✕ PHISHING'   },
  };
  const s = c[status] ?? c.safe;
  return <span style={{ fontFamily: '"Courier New",monospace', fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', color: s.color, background: s.bg, border: `1px solid ${s.border}`, borderRadius: 4, padding: '3px 8px', whiteSpace: 'nowrap' }}>{s.text}</span>;
};

export const HistoryPage: React.FC = () => {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('all');
  const [search,  setSearch]  = useState('');

  useEffect(() => {
    getScanHistory()
      .then(d => setEntries(Array.isArray(d) ? d : []))
      .catch(() => {
        try { setEntries(JSON.parse(localStorage.getItem('scan_history') || '[]')); } catch { setEntries([]); }
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = entries.filter(e =>
    (filter === 'all' || e.status === filter) &&
    e.url.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 20px' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: '"Courier New",monospace', fontSize: 22, fontWeight: 700, color: '#00ff88', marginBottom: 4 }}>SCAN HISTORY</h1>
        <p style={{ fontFamily: '"Courier New",monospace', fontSize: 11, color: 'rgba(150,180,160,0.5)' }}>{entries.length} total scans</p>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search URLs..."
          style={{ flex: 1, minWidth: 180, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0,255,136,0.15)', borderRadius: 8, padding: '8px 14px', fontFamily: '"Courier New",monospace', fontSize: 11, color: '#ddeee6', outline: 'none' }}/>
        <div style={{ display: 'flex', gap: 6 }}>
          {['all','safe','suspicious','phishing'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ fontFamily: '"Courier New",monospace', fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', padding: '6px 12px', borderRadius: 6, cursor: 'pointer', border: `1px solid ${filter===f?'rgba(0,255,136,0.3)':'rgba(255,255,255,0.08)'}`, background: filter===f?'rgba(0,255,136,0.08)':'transparent', color: filter===f?'#00ff88':'rgba(150,180,160,0.5)' }}>
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, fontFamily: '"Courier New",monospace', color: 'rgba(0,255,136,0.4)', fontSize: 11 }}>LOADING...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, fontFamily: '"Courier New",monospace', color: 'rgba(150,180,160,0.3)', fontSize: 11 }}>NO SCANS FOUND — Go scan some URLs!</div>
      ) : (
        <div style={{ background: 'rgba(5,12,20,0.8)', border: '1px solid rgba(0,255,136,0.08)', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 70px 150px', gap: 12, padding: '10px 18px', background: 'rgba(0,255,136,0.03)', borderBottom: '1px solid rgba(0,255,136,0.08)' }}>
            {['URL','STATUS','SCORE','SCANNED AT'].map(h => <span key={h} style={{ fontFamily: '"Courier New",monospace', fontSize: 8, color: 'rgba(150,180,160,0.4)', letterSpacing: '0.15em' }}>{h}</span>)}
          </div>
          {filtered.map((e, i) => (
            <div key={e.id||i} style={{ display: 'grid', gridTemplateColumns: '1fr 120px 70px 150px', gap: 12, padding: '11px 18px', alignItems: 'center', borderBottom: i<filtered.length-1?'1px solid rgba(255,255,255,0.025)':'none' }}
              onMouseEnter={el => (el.currentTarget.style.background='rgba(0,255,136,0.02)')}
              onMouseLeave={el => (el.currentTarget.style.background='transparent')}>
              <span style={{ fontFamily: '"Courier New",monospace', fontSize: 10, color: 'rgba(200,220,210,0.75)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{truncateUrl(e.url, 50)}</span>
              <Badge status={e.status}/>
              <span style={{ fontFamily: '"Courier New",monospace', fontSize: 11, fontWeight: 700, color: e.status==='safe'?'#00ff88':e.status==='suspicious'?'#fbbf24':'#ef4444' }}>{e.safety_score}/100</span>
              <span style={{ fontFamily: '"Courier New",monospace', fontSize: 9, color: 'rgba(150,180,160,0.45)' }}>{formatDate(e.scanned_at)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
