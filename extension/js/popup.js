/**
 * PhishGuard AI — Popup Script
 */

const circumference = 2 * Math.PI * 36; // r=36

// ── State ────────────────────────────────────────────────────────
let currentTabId = null;
let currentUrl   = null;
let settings     = { autoscan: true, banner: true, notif: true, apiUrl: 'http://localhost:8000' };

// ── Init ─────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  await loadSettings();
  setupTabs();
  setupToggles();
  setupManualScan();
  setupHistoryTab();
  setupSettingsTab();
  await checkApiHealth();
  await loadCurrentTab();
});

// ── Settings ──────────────────────────────────────────────────────
async function loadSettings() {
  const data = await chrome.storage.local.get('settings');
  if (data.settings) settings = { ...settings, ...data.settings };
  document.getElementById('apiUrl').value = settings.apiUrl;
  document.getElementById('settingsApiUrl').textContent = settings.apiUrl;
  applyToggles();
}

async function saveSettings() {
  await chrome.storage.local.set({ settings });
}

function applyToggles() {
  setToggle('toggle-autoscan', settings.autoscan);
  setToggle('toggle-banner',   settings.banner);
  setToggle('toggle-notif',    settings.notif);
}

function setToggle(id, val) {
  const el = document.getElementById(id);
  if (val) el.classList.add('on'); else el.classList.remove('on');
}

// ── Tabs ──────────────────────────────────────────────────────────
function setupTabs() {
  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
      if (btn.dataset.tab === 'history') loadHistory();
    });
  });
}

// ── Toggles ───────────────────────────────────────────────────────
function setupToggles() {
  ['autoscan','banner','notif'].forEach(key => {
    document.getElementById(`toggle-${key}`).addEventListener('click', async () => {
      settings[key] = !settings[key];
      setToggle(`toggle-${key}`, settings[key]);
      await saveSettings();
    });
  });
}

// ── API Health ────────────────────────────────────────────────────
async function checkApiHealth() {
  const pill  = document.getElementById('apiStatus');
  const dot   = pill.querySelector('.status-dot');
  const label = pill.querySelector('.status-label');
  try {
    const r = await fetch(`${settings.apiUrl}/health`, { signal: AbortSignal.timeout(3000) });
    if (r.ok) {
      pill.className  = 'status-pill online';
      label.textContent = 'ONLINE';
    } else { throw new Error(); }
  } catch {
    pill.className  = 'status-pill offline';
    label.textContent = 'OFFLINE';
  }
}

// ── Current tab ───────────────────────────────────────────────────
async function loadCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;
  currentTabId = tab.id;
  currentUrl   = tab.url;

  const urlEl = document.getElementById('currentUrl');
  if (!currentUrl?.startsWith('http')) {
    urlEl.textContent = 'Not a web page';
    showIdle('—', 'Not a website', 'Extension only works on http/https pages');
    return;
  }

  try { urlEl.textContent = new URL(currentUrl).hostname; } catch { urlEl.textContent = currentUrl; }

  // Try to get cached result first
  const data = await chrome.storage.local.get(`scan_${currentTabId}`);
  if (data[`scan_${currentTabId}`]) {
    renderResult(data[`scan_${currentTabId}`]);
  } else {
    showScanning();
    scanUrl(currentUrl);
  }
}

// ── Scan ──────────────────────────────────────────────────────────
function scanUrl(url) {
  showScanning();
  chrome.runtime.sendMessage({ type: 'SCAN_URL', url }, (res) => {
    if (res?.success) renderResult(res.result);
    else showError(res?.error || 'Backend offline. Start the server.');
  });
}

function setupManualScan() {
  const input = document.getElementById('manualUrl');
  const btn   = document.getElementById('scanBtn');

  btn.addEventListener('click', () => doManualScan());
  input.addEventListener('keydown', e => { if (e.key === 'Enter') doManualScan(); });

  function doManualScan() {
    let url = input.value.trim();
    if (!url) return;
    if (!url.startsWith('http')) url = 'https://' + url;
    document.getElementById('currentUrl').textContent = (() => { try { return new URL(url).hostname; } catch { return url; } })();
    scanUrl(url);
  }
}

// ── Render result ─────────────────────────────────────────────────
function renderResult(result) {
  const { status, safety_score, risk_level, features, details } = result;

  // Score ring
  const score   = safety_score ?? 50;
  const color   = status === 'safe' ? '#00ff88' : status === 'suspicious' ? '#fbbf24' : '#ef4444';
  const offset  = circumference - (score / 100) * circumference;
  const fill    = document.getElementById('ringFill');
  fill.style.stroke           = color;
  fill.style.strokeDashoffset = offset;
  document.getElementById('ringScore').textContent = score;
  document.getElementById('ringScore').style.color = color;
  document.getElementById('ringWrap').classList.remove('scanning-ring');

  // Verdict badge
  const badge = document.getElementById('verdictBadge');
  badge.className = `verdict-badge ${status}`;
  document.getElementById('verdictIcon').textContent = status === 'safe' ? '✓' : status === 'suspicious' ? '!' : '✕';
  document.getElementById('verdictText').textContent = status.toUpperCase();

  const titles = { safe: 'Site is Safe', suspicious: 'Suspicious Activity', phishing: 'PHISHING DETECTED' };
  const subs   = {
    safe:       `Risk: ${risk_level} · Confidence: ${((result.confidence_score ?? 0.9) * 100).toFixed(0)}%`,
    suspicious: `Proceed with caution · Risk: ${risk_level}`,
    phishing:   `Do NOT enter credentials on this site!`,
  };
  document.getElementById('verdictTitle').textContent = titles[status];
  document.getElementById('verdictSub').textContent   = subs[status];

  // Signals
  const f = features || {};
  setSignal('sig-ssl',      f.has_https ? 'ok' : 'danger',  f.has_https ? 'VALID' : 'MISSING');
  setSignal('sig-domain',   f.domain_age_days > 180 ? 'ok' : f.domain_age_days > 30 ? 'warn' : 'danger',
                            f.domain_age_days != null ? `${f.domain_age_days}d` : 'N/A');
  setSignal('sig-keywords', f.suspicious_keyword_count === 0 ? 'ok' : f.suspicious_keyword_count < 3 ? 'warn' : 'danger',
                            `${f.suspicious_keyword_count ?? 0} FOUND`);
  setSignal('sig-https',    f.has_https ? 'ok' : 'danger',  f.has_https ? 'YES' : 'NO');
  setSignal('sig-redirect', (f.subdomain_count ?? 0) < 2 ? 'ok' : 'warn', `${f.subdomain_count ?? 0} SUBS`);
  setSignal('sig-risk',     risk_level === 'Low' ? 'ok' : risk_level === 'Medium' ? 'warn' : 'danger', (risk_level ?? 'N/A').toUpperCase());

  // Inject warning banner via content script for phishing sites
  if (status === 'phishing' && settings.banner) {
    chrome.tabs.sendMessage(currentTabId, {
      type: 'SHOW_WARNING', status, url: result.url, score,
    });
  }

  updateScanCount();
}

function setSignal(id, cls, val) {
  const el = document.getElementById(id);
  el.className = `sig ${cls}`;
  el.querySelector('.sig-val').textContent = val;
}

function showScanning() {
  document.getElementById('ringWrap').classList.add('scanning-ring');
  document.getElementById('ringFill').style.stroke = '#60a5fa';
  document.getElementById('ringFill').style.strokeDashoffset = circumference * 0.3;
  document.getElementById('ringScore').textContent = '…';
  document.getElementById('ringScore').style.color = '#60a5fa';
  const badge = document.getElementById('verdictBadge');
  badge.className = 'verdict-badge scanning';
  document.getElementById('verdictIcon').textContent  = '◌';
  document.getElementById('verdictText').textContent  = 'SCANNING';
  document.getElementById('verdictTitle').textContent = 'Analyzing site...';
  document.getElementById('verdictSub').textContent   = 'Running ML detection';
  ['ssl','domain','keywords','https','redirect','risk'].forEach(k => setSignal(`sig-${k}`, '', '—'));
}

function showIdle(score, title, sub) {
  document.getElementById('ringScore').textContent = score;
  document.getElementById('verdictTitle').textContent = title;
  document.getElementById('verdictSub').textContent   = sub;
}

function showError(msg) {
  document.getElementById('ringWrap').classList.remove('scanning-ring');
  document.getElementById('ringScore').textContent = '!';
  document.getElementById('ringScore').style.color = '#ef4444';
  const badge = document.getElementById('verdictBadge');
  badge.className = 'verdict-badge error';
  document.getElementById('verdictIcon').textContent  = '✕';
  document.getElementById('verdictText').textContent  = 'ERROR';
  document.getElementById('verdictTitle').textContent = 'Cannot reach backend';
  document.getElementById('verdictSub').textContent   = msg;
}

// ── History tab ───────────────────────────────────────────────────
function setupHistoryTab() {
  document.getElementById('clearHistory').addEventListener('click', async () => {
    chrome.runtime.sendMessage({ type: 'CLEAR_HISTORY' }, () => loadHistory());
  });
}

function loadHistory() {
  chrome.runtime.sendMessage({ type: 'GET_HISTORY' }, ({ history }) => {
    const list = document.getElementById('historyList');
    if (!history || history.length === 0) {
      list.innerHTML = '<div class="empty-state">NO SCANS YET<br><br>Browse any website to start</div>';
      return;
    }
    list.innerHTML = history.slice(0, 100).map(h => `
      <div class="hist-item">
        <div class="hist-dot ${h.status}"></div>
        <div class="hist-info">
          <div class="hist-url" title="${h.url}">${truncate(h.url, 42)}</div>
          <div class="hist-meta">${h.status.toUpperCase()} · ${formatTime(h.scanned_at)}</div>
        </div>
        <div class="hist-score ${h.status}">${h.safety_score}</div>
      </div>
    `).join('');
  });
}

// ── Settings tab ──────────────────────────────────────────────────
function setupSettingsTab() {
  document.getElementById('saveApi').addEventListener('click', async () => {
    settings.apiUrl = document.getElementById('apiUrl').value.trim().replace(/\/$/, '');
    await saveSettings();
    document.getElementById('settingsApiUrl').textContent = settings.apiUrl;
    const msg = document.getElementById('apiSaveMsg');
    msg.style.display = 'block';
    setTimeout(() => msg.style.display = 'none', 2000);
    await checkApiHealth();
  });
}

// ── Scan counter ──────────────────────────────────────────────────
async function updateScanCount() {
  const data = await chrome.storage.local.get('scan_history');
  const history = data.scan_history || [];
  const today = new Date().toDateString();
  const todayCount = history.filter(h => new Date(h.scanned_at).toDateString() === today).length;
  document.getElementById('scanCount').textContent = `${todayCount} scan${todayCount !== 1 ? 's' : ''} today`;
}

// ── Helpers ───────────────────────────────────────────────────────
function truncate(str, n) { return str?.length > n ? str.slice(0, n) + '…' : str; }

function formatTime(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }) +
           ' · ' + d.toLocaleDateString('en', { month: 'short', day: 'numeric' });
  } catch { return iso; }
}
