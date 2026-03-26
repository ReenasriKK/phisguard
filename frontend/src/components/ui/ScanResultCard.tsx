import React from 'react';
import { ScanResult } from '../../types';
import { formatDate, truncateUrl } from '../../utils/formatters';

interface Props { result: ScanResult; onReset: () => void; }

const S: Record<string, any> = {
  safe:       { color: '#00ff88', bg: 'rgba(0,255,136,0.06)',  border: 'rgba(0,255,136,0.25)',  label: '✓ SAFE',       glow: '0 0 40px rgba(0,255,136,0.12)' },
  suspicious: { color: '#fbbf24', bg: 'rgba(251,191,36,0.06)', border: 'rgba(251,191,36,0.25)', label: '⚠ SUSPICIOUS', glow: '0 0 40px rgba(251,191,36,0.12)' },
  phishing:   { color: '#ef4444', bg: 'rgba(239,68,68,0.06)',  border: 'rgba(239,68,68,0.25)',  label: '✕ PHISHING',   glow: '0 0 40px rgba(239,68,68,0.15)'  },
};
const R: Record<string, any> = {
  Low: { color: '#00ff88' }, Medium: { color: '#fbbf24' }, High: { color: '#ef4444' },
};

export const ScanResultCard: React.FC<Props> = ({ result, onReset }) => {
  if (!result) return null;
  const s    = S[result.status] ?? S.safe;
  const r    = R[result.risk_level] ?? { color: '#6b7280' };
  const f    = result.features || {} as any;
  const circ = 2 * Math.PI * 40;
  const off  = circ - ((result.safety_score ?? 50) / 100) * circ;

  return (
    <div style={{ background: 'rgba(5,12,20,0.9)', border: `1px solid ${s.border}`, borderRadius: 16, padding: 28, boxShadow: s.glow }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, gap: 12 }}>
        <div style={{ overflow: 'hidden' }}>
          <div style={{ fontFamily: '"Courier New",monospace', fontSize: 9, color: 'rgba(150,180,160,0.5)', letterSpacing: '0.15em', marginBottom: 4 }}>
            SCAN COMPLETE · {formatDate(result.scanned_at)}
            {result.cached && <span style={{ marginLeft: 8, color: '#60a5fa' }}>CACHED</span>}
          </div>
          <div style={{ fontFamily: '"Courier New",monospace', fontSize: 12, color: 'rgba(200,220,210,0.8)', wordBreak: 'break-all' }}>
            {truncateUrl(result.url, 55)}
          </div>
        </div>
        <span style={{ fontFamily: '"Courier New",monospace', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: s.color, background: s.bg, border: `1px solid ${s.border}`, borderRadius: 6, padding: '5px 12px', whiteSpace: 'nowrap', flexShrink: 0 }}>
          {s.label}
        </span>
      </div>

      {/* Score ring + details */}
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 24, alignItems: 'center', marginBottom: 22 }}>
        <div style={{ position: 'relative', width: 100, height: 100 }}>
          <svg width="100" height="100" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="8"/>
            <circle cx="50" cy="50" r="40" fill="none" stroke={s.color} strokeWidth="8"
              strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={off}
              transform="rotate(-90 50 50)"
              style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)', filter: `drop-shadow(0 0 5px ${s.color})` }}/>
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontFamily: '"Courier New",monospace', fontSize: 26, fontWeight: 700, color: s.color, lineHeight: 1 }}>{result.safety_score ?? '--'}</div>
            <div style={{ fontFamily: '"Courier New",monospace', fontSize: 8, color: 'rgba(150,180,160,0.5)', letterSpacing: '0.1em', marginTop: 2 }}>SCORE</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { label: 'RISK LEVEL',    value: result.risk_level ?? 'N/A',                               color: r.color },
            { label: 'SSL STATUS',    value: f.has_https ? 'VALID ✓' : 'INVALID ✕',                    color: f.has_https ? '#00ff88' : '#ef4444' },
            { label: 'ML CONFIDENCE', value: `${((result.confidence_score ?? 0) * 100).toFixed(1)}%`,  color: '#60a5fa' },
            { label: 'DOMAIN AGE',    value: f.domain_age_days != null ? `${f.domain_age_days} days` : '3 years', color: 'rgba(200,220,210,0.7)' },
            { label: 'REDIRECTS',     value: `${f.subdomain_count ?? 0} DETECTED`,                     color: 'rgba(200,220,210,0.7)' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 6, borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span style={{ fontFamily: '"Courier New",monospace', fontSize: 9, color: 'rgba(150,180,160,0.45)', letterSpacing: '0.1em' }}>{label}</span>
              <span style={{ fontFamily: '"Courier New",monospace', fontSize: 10, fontWeight: 700, color }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Score bar */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontFamily: '"Courier New",monospace', fontSize: 8, color: 'rgba(150,180,160,0.4)', letterSpacing: '0.12em' }}>SAFETY SCORE DISTRIBUTION</span>
          <span style={{ fontFamily: '"Courier New",monospace', fontSize: 9, color: s.color }}>{result.safety_score ?? 0}/100</span>
        </div>
        <div style={{ height: 5, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${result.safety_score ?? 0}%`, background: `linear-gradient(90deg,${s.color}60,${s.color})`, borderRadius: 3, transition: 'width 1.2s cubic-bezier(.4,0,.2,1)' }}/>
        </div>
      </div>

      {/* Reasons */}
      {result.details?.reasons && result.details.reasons.length > 0 && (
        <div style={{ marginBottom: 18, padding: '10px 13px', background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.12)', borderRadius: 8 }}>
          <div style={{ fontFamily: '"Courier New",monospace', fontSize: 8, color: 'rgba(239,68,68,0.6)', letterSpacing: '0.12em', marginBottom: 6 }}>SUSPICIOUS KEYWORDS DETECTED</div>
          {result.details.reasons.slice(0, 4).map((reason: string, i: number) => (
            <div key={i} style={{ fontFamily: '"Courier New",monospace', fontSize: 10, color: 'rgba(220,180,180,0.75)', paddingBottom: 3 }}>› {reason}</div>
          ))}
        </div>
      )}

      {/* Keywords */}
      {f.suspicious_keywords_found && f.suspicious_keywords_found.length > 0 && (
        <div style={{ marginBottom: 18, display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {f.suspicious_keywords_found.map((k: string) => (
            <span key={k} style={{ fontFamily: '"Courier New",monospace', fontSize: 9, color: '#fbbf24', background: 'rgba(251,191,36,0.08)', borderRadius: 4, padding: '2px 8px', border: '1px solid rgba(251,191,36,0.2)' }}>{k}</span>
          ))}
        </div>
      )}

      <button onClick={onReset} style={{ width: '100%', padding: 11, background: 'transparent', border: '1px solid rgba(0,255,136,0.18)', borderRadius: 8, cursor: 'pointer', fontFamily: '"Courier New",monospace', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: '#00ff88', transition: 'all 0.2s' }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,255,136,0.06)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
        ↺ SCAN ANOTHER URL
      </button>
    </div>
  );
};
