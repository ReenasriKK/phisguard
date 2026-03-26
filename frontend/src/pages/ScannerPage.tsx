import React, { useState } from 'react';
import { useScanner } from '../hooks/useScanner';
import { ScanResultCard } from '../components/ui/ScanResultCard';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

const EXAMPLES = [
  'https://google.com',
  'http://paypa1-verify.ru/login',
  'https://secure-amazon-login.xyz',
  'http://free-prize-winner.tk/claim',
];

export const ScannerPage: React.FC = () => {
  const [url, setUrl] = useState('');
  const { isScanning, result, scan, reset } = useScanner();

  const handleScan = () => { if (url.trim()) scan(url); };

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', background: '#05080f', padding: '48px 20px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>

        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h1 style={{ fontFamily: '"Courier New",monospace', fontSize: 32, fontWeight: 700, color: '#e8f0ec', lineHeight: 1.3, marginBottom: 14 }}>
            Detect <span style={{ color: '#00ff88' }}>Phishing</span> URLs<br/>with Machine Learning
          </h1>
          <p style={{ fontFamily: 'sans-serif', fontSize: 14, color: 'rgba(150,180,160,0.6)', lineHeight: 1.6 }}>
            Enter any URL to receive an instant AI-powered safety assessment.<br/>
            Our ML model analyzes 17 threat vectors in real-time.
          </p>
        </div>

        {/* Input */}
        {!result && !isScanning && (
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', gap: 10, background: 'rgba(7,9,15,0.9)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: 12, padding: '8px 8px 8px 18px', marginBottom: 16 }}>
              <input
                value={url} onChange={e => setUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleScan()}
                placeholder="Enter URL to scan — e.g. https://example.com"
                style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontFamily: '"Courier New",monospace', fontSize: 13, color: '#ddeee6', caretColor: '#00ff88' }}
              />
              <button onClick={handleScan} disabled={!url.trim()} style={{ background: '#00ff88', color: '#05080f', border: 'none', borderRadius: 8, padding: '10px 22px', cursor: 'pointer', fontFamily: '"Courier New",monospace', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', transition: 'all 0.2s', opacity: url.trim() ? 1 : 0.4 }}>
                ⬡ SCAN
              </button>
            </div>

            {/* Example URLs */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <span style={{ fontFamily: '"Courier New",monospace', fontSize: 9, color: 'rgba(150,180,160,0.35)', letterSpacing: '0.1em', alignSelf: 'center' }}>TRY:</span>
              {EXAMPLES.map(ex => (
                <button key={ex} onClick={() => { setUrl(ex); scan(ex); }} style={{ fontFamily: '"Courier New",monospace', fontSize: 9, color: 'rgba(0,255,136,0.5)', background: 'rgba(0,255,136,0.04)', border: '1px solid rgba(0,255,136,0.12)', borderRadius: 5, padding: '4px 10px', cursor: 'pointer', transition: 'all 0.2s' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(0,255,136,0.3)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(0,255,136,0.12)')}>
                  {ex.replace('https://','').replace('http://','').slice(0,30)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading */}
        {isScanning && <LoadingSpinner />}

        {/* Result */}
        {result && !isScanning && (
          <ScanResultCard result={result} onReset={() => { reset(); setUrl(''); }} />
        )}
      </div>
    </div>
  );
};
