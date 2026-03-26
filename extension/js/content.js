/**
 * PhishGuard AI — Content Script
 * Injects a warning banner on phishing pages
 */

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'SHOW_WARNING' && msg.status === 'phishing') {
    showWarningBanner(msg.url, msg.score);
  }
});

function showWarningBanner(url, score) {
  if (document.getElementById('phishguard-banner')) return;

  const banner = document.createElement('div');
  banner.id = 'phishguard-banner';
  banner.style.cssText = `
    position: fixed; top: 0; left: 0; right: 0; z-index: 2147483647;
    background: linear-gradient(135deg, #1a0505, #2d0808);
    border-bottom: 3px solid #ef4444;
    padding: 14px 20px;
    display: flex; align-items: center; gap: 14px;
    font-family: 'Courier New', monospace;
    box-shadow: 0 4px 30px rgba(239,68,68,0.4);
    animation: slideDown 0.3s ease-out;
  `;

  banner.innerHTML = `
    <style>
      @keyframes slideDown { from { transform: translateY(-100%); } to { transform: translateY(0); } }
      @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
      #phishguard-banner * { box-sizing: border-box; }
    </style>

    <div style="width:40px;height:40px;background:rgba(239,68,68,0.15);border:2px solid #ef4444;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z" fill="rgba(239,68,68,0.2)" stroke="#ef4444" stroke-width="1.5"/>
        <path d="M12 8v4M12 16h.01" stroke="#ef4444" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    </div>

    <div style="flex:1">
      <div style="color:#ef4444;font-size:13px;font-weight:700;letter-spacing:0.08em;margin-bottom:3px">
        ⚠ PHISHGUARD AI — PHISHING SITE DETECTED
      </div>
      <div style="color:rgba(255,150,150,0.7);font-size:10px;letter-spacing:0.05em">
        This website has been flagged as dangerous. Safety Score: ${score}/100 · Proceed with extreme caution.
      </div>
    </div>

    <div style="display:flex;gap:8px;flex-shrink:0">
      <button id="pg-go-back" style="
        background:#ef4444;color:#fff;border:none;border-radius:7px;
        padding:8px 16px;font-family:'Courier New',monospace;font-size:11px;
        font-weight:700;cursor:pointer;letter-spacing:0.06em">
        ← GO BACK SAFELY
      </button>
      <button id="pg-dismiss" style="
        background:rgba(239,68,68,0.1);color:rgba(255,150,150,0.7);
        border:1px solid rgba(239,68,68,0.25);border-radius:7px;
        padding:8px 14px;font-family:'Courier New',monospace;font-size:11px;
        cursor:pointer;letter-spacing:0.06em">
        IGNORE RISK
      </button>
    </div>
  `;

  document.body.prepend(banner);

  document.getElementById('pg-go-back').onclick = () => history.back();
  document.getElementById('pg-dismiss').onclick = () => banner.remove();
}
