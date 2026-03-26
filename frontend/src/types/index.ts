export type ThreatStatus = 'safe' | 'suspicious' | 'phishing';
export type RiskLevel    = 'Low'  | 'Medium'     | 'High';

export interface URLFeatures {
  url_length:                number;
  domain:                    string;
  has_ip:                    boolean;
  special_char_count:        number;
  suspicious_keyword_count:  number;
  suspicious_keywords_found: string[];
  has_https:                 boolean;
  subdomain_count:           number;
  path_depth:                number;
  has_at_symbol:             boolean;
  has_double_slash:          boolean;
  digit_ratio:               number;
  domain_age_days:           number | null;
  tld:                       string;
}

export interface ScanResult {
  url:              string;
  status:           ThreatStatus;
  safety_score:     number;
  confidence_score: number;
  risk_level:       RiskLevel;
  prediction:       string;
  features:         URLFeatures;
  scanned_at:       string;
  cached:           boolean;
  details?: {
    heuristic_score?:   number;
    reasons?:           string[];
    model_used?:        string;
    domain_age_days?:   number | null;
    is_trusted_domain?: boolean;
  };
}

export interface HistoryEntry {
  id:               string;
  url:              string;
  safety_score:     number;
  confidence_score: number;
  status:           ThreatStatus;
  risk_level:       RiskLevel;
  scanned_at:       string;
}

export interface DashboardStats {
  total_scanned:     number;
  phishing_detected: number;
  suspicious_found:  number;
  safe_sites:        number;
  accuracy_rate:     number;
  avg_scan_time:     number;
  scans_today:       number;
  threats_today:     number;
}
