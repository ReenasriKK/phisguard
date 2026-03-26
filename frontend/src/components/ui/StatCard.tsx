import React from 'react';

interface Props { label: string; value: number; color: string; icon: string; sublabel?: string; }

export const StatCard: React.FC<Props> = ({ label, value, color, icon, sublabel }) => (
  <div style={{ background: 'rgba(5,12,20,0.8)', border: `1px solid ${color}20`, borderRadius: 12, padding: '18px 20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
      <span style={{ fontFamily: '"Courier New",monospace', fontSize: 8, color: 'rgba(150,180,160,0.5)', letterSpacing: '0.18em' }}>{label}</span>
      <span style={{ fontSize: 18 }}>{icon}</span>
    </div>
    <div style={{ fontFamily: '"Courier New",monospace', fontSize: 32, fontWeight: 700, color, lineHeight: 1, marginBottom: 6 }}>
      {value?.toLocaleString() ?? 0}
    </div>
    {sublabel && <div style={{ fontFamily: '"Courier New",monospace', fontSize: 9, color: 'rgba(150,180,160,0.4)' }}>{sublabel}</div>}
  </div>
);
