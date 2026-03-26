/**
 * PhishGuard AI — Background Service Worker (Manifest V3)
 * Handles auto-scan on navigation, badge updates, notifications
 */

const API_BASE = 'http://localhost:8000';
const CACHE_KEY = 'phishguard_cache';

// ── Badge color map ──────────────────────────────────────────────
const BADGE = {
  safe:       { color: '#22c55e', text: '✓' },
  suspicious: { color: '#f59e0b', text: '!' },
  phishing:   { color: '#ef4444', text: '✕' },
  scanning:   { color: '#3b82f6', text: '…' },
  error:      { color: '#6b7280', text: '?' },
};

function setBadge(status, tabId) {
  const b = BADGE[status] || BADGE.error;
  chrome.action.setBadgeText({ text: b.text, tabId });
  chrome.action.setBadgeBackgroundColor({ color: b.color, tabId });
}

// ── Auto-scan on page navigation ─────────────────────────────────
chrome.webNavigation.onCompleted.addListener(async (details) => {
  if (details.frameId !== 0) return; // main frame only
  const url = details.url;
  if (!url.startsWith('http://') && !url.startsWith('https://')) return;
  if (url.startsWith('chrome://') || url.startsWith('chrome-extension://')) return;

  setBadge('scanning', details.tabId);

  try {
    const result = await scanUrl(url);
    setBadge(result.status, details.tabId);

    // Store result for popup to read
    await chrome.storage.local.set({ [`scan_${details.tabId}`]: result });

    // Show notification for phishing sites
    if (result.status === 'phishing') {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: '⚠️ PhishGuard AI — PHISHING DETECTED',
        message: `Dangerous site blocked: ${truncate(url, 60)}\nRisk Score: ${result.safety_score}/100`,
        priority: 2,
      });
    }
  } catch {
    setBadge('error', details.tabId);
  }
});

// ── Scan URL via backend API ──────────────────────────────────────
async function scanUrl(url) {
  // Check local cache first (5 min TTL)
  const cacheData = await chrome.storage.local.get('url_cache');
  const cache = cacheData.url_cache || {};
  const cached = cache[url];
  if (cached && Date.now() - cached.ts < 5 * 60 * 1000) {
    return { ...cached.result, cached: true };
  }

  const response = await fetch(`${API_BASE}/scan-url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) throw new Error(`API error: ${response.status}`);
  const result = await response.json();

  // Save to cache
  cache[url] = { result, ts: Date.now() };
  // Keep cache small (max 200 entries)
  const keys = Object.keys(cache);
  if (keys.length > 200) delete cache[keys[0]];
  await chrome.storage.local.set({ url_cache: cache });

  // Save to history
  const histData = await chrome.storage.local.get('scan_history');
  const history = histData.scan_history || [];
  history.unshift({
    id: Date.now().toString(),
    url: result.url,
    status: result.status,
    safety_score: result.safety_score,
    risk_level: result.risk_level,
    scanned_at: result.scanned_at || new Date().toISOString(),
  });
  await chrome.storage.local.set({
    scan_history: history.slice(0, 500),
  });

  return result;
}

// ── Message listener (from popup) ────────────────────────────────
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'SCAN_URL') {
    scanUrl(msg.url)
      .then(result => sendResponse({ success: true, result }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true; // keep channel open for async
  }

  if (msg.type === 'GET_TAB_RESULT') {
    chrome.storage.local.get(`scan_${msg.tabId}`).then(data => {
      sendResponse({ result: data[`scan_${msg.tabId}`] || null });
    });
    return true;
  }

  if (msg.type === 'GET_HISTORY') {
    chrome.storage.local.get('scan_history').then(data => {
      sendResponse({ history: data.scan_history || [] });
    });
    return true;
  }

  if (msg.type === 'CLEAR_HISTORY') {
    chrome.storage.local.set({ scan_history: [] }).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }
});

function truncate(str, n) {
  return str.length > n ? str.slice(0, n) + '…' : str;
}
