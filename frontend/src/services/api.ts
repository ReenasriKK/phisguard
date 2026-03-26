import axios from 'axios';
import { ScanResult, DashboardStats, HistoryEntry, ThreatStatus, RiskLevel } from '../types';

const API_BASE = 'http://localhost:8000';

const api = axios.create({ baseURL: API_BASE, timeout: 30000 });

export const scanUrl = async (url: string): Promise<ScanResult> => {
  const { data: d } = await api.post('/scan-url', { url });
  const status = (['safe','suspicious','phishing'].includes(d.status) ? d.status : 'safe') as ThreatStatus;
  const risk   = (['Low','Medium','High'].includes(d.risk_level) ? d.risk_level : 'Low') as RiskLevel;
  const f      = d.features || {};
  return {
    url:              d.url || url,
    status,
    safety_score:     typeof d.safety_score === 'number' ? d.safety_score : 50,
    confidence_score: typeof d.confidence_score === 'number' ? d.confidence_score : 0.5,
    risk_level:       risk,
    prediction:       d.prediction || status,
    cached:           !!d.cached,
    scanned_at:       d.scanned_at || new Date().toISOString(),
    features: {
      url_length:                f.url_length ?? url.length,
      domain:                    f.domain ?? '',
      has_ip:                    !!f.has_ip,
      special_char_count:        f.special_char_count ?? 0,
      suspicious_keyword_count:  f.suspicious_keyword_count ?? 0,
      suspicious_keywords_found: Array.isArray(f.suspicious_keywords_found) ? f.suspicious_keywords_found : [],
      has_https:                 f.has_https ?? url.startsWith('https'),
      subdomain_count:           f.subdomain_count ?? 0,
      path_depth:                f.path_depth ?? 0,
      has_at_symbol:             !!f.has_at_symbol,
      has_double_slash:          !!f.has_double_slash,
      digit_ratio:               f.digit_ratio ?? 0,
      domain_age_days:           f.domain_age_days ?? null,
      tld:                       f.tld ?? '',
    },
    details: d.details || {},
  };
};

export const getScanHistory = async (): Promise<HistoryEntry[]> => {
  const { data } = await api.get('/history');
  return Array.isArray(data) ? data : [];
};

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const { data } = await api.get('/dashboard/stats');
  return data;
};

export const checkHealth = async (): Promise<boolean> => {
  try { const r = await api.get('/health', { timeout: 3000 }); return r.status === 200; }
  catch { return false; }
};

export const getMockScanResult = (url: string): ScanResult => {
  const score  = Math.floor(Math.random() * 100);
  const status = (score > 70 ? 'safe' : score > 40 ? 'suspicious' : 'phishing') as ThreatStatus;
  const risk   = (score > 70 ? 'Low'  : score > 40 ? 'Medium'     : 'High') as RiskLevel;
  return {
    url, status, safety_score: score,
    confidence_score: parseFloat((Math.random() * 0.3 + 0.7).toFixed(4)),
    risk_level: risk, prediction: status, cached: false,
    scanned_at: new Date().toISOString(),
    features: {
      url_length: url.length, domain: (() => { try { return new URL(url).hostname; } catch { return url; } })(),
      has_ip: false, special_char_count: 0,
      suspicious_keyword_count: score < 50 ? 3 : 0,
      suspicious_keywords_found: score < 50 ? ['login','verify','account'] : [],
      has_https: url.startsWith('https'), subdomain_count: 0,
      path_depth: url.split('/').length - 3, has_at_symbol: false,
      has_double_slash: false, digit_ratio: 0.1, domain_age_days: score > 70 ? 1200 : 15, tld: 'com',
    },
    details: { heuristic_score: parseFloat((1 - score/100).toFixed(4)), reasons: score < 50 ? ['Suspicious keywords'] : [], model_used: 'heuristic', is_trusted_domain: score > 85 },
  };
};

export const getMockDashboardStats = (): DashboardStats => ({
  total_scanned: 2847, phishing_detected: 342, suspicious_found: 189,
  safe_sites: 2316, accuracy_rate: 97.8, avg_scan_time: 0.23,
  scans_today: 47, threats_today: 5,
});
