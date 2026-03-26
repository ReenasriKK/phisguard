import React, { useEffect, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { StatCard } from '../components/ui/StatCard';
import { getDashboardStats, getMockDashboardStats } from '../services/api';
import { DashboardStats } from '../types';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler);

const last7 = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() - (6 - i));
  return { date: d.toLocaleDateString('en', { month: 'short', day: 'numeric' }), count: Math.floor(Math.random() * 300) + 80 };
});

const chartBase = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { backgroundColor: 'rgba(5,12,20,0.95)', titleColor: '#00ff88', bodyColor: '#e8f0ec', borderColor: 'rgba(0,255,136,0.2)', borderWidth: 1 } },
};
const axis = { ticks: { color: 'rgba(150,180,160,0.5)', font: { size: 9 } }, grid: { color: 'rgba(255,255,255,0.04)' }, border: { color: 'rgba(255,255,255,0.06)' } };

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch(() => setTimeout(() => setStats(getMockDashboardStats()), 600));
  }, []);

  if (!stats) return (
    <div style={{ minHeight: 'calc(100vh-64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#05080f' }}>
      <div style={{ fontFamily: '"Courier New",monospace', color: 'rgba(0,255,136,0.6)', fontSize: 12, letterSpacing: '0.15em' }}>LOADING ANALYTICS...</div>
    </div>
  );

  const donut = { labels: ['Safe','Phishing','Suspicious'], datasets: [{ data: [stats.safe_sites, stats.phishing_detected, stats.suspicious_found], backgroundColor: ['rgba(0,255,136,0.7)','rgba(239,68,68,0.7)','rgba(251,191,36,0.7)'], borderColor: ['#00ff88','#ef4444','#fbbf24'], borderWidth: 2, hoverOffset: 6 }] };
  const bar   = { labels: last7.map(d => d.date), datasets: [{ label: 'Scans', data: last7.map(d => d.count), backgroundColor: 'rgba(0,255,136,0.15)', borderColor: '#00ff88', borderWidth: 2, borderRadius: 4 }] };
  const line  = { labels: last7.map(d => d.date), datasets: [
    { label: 'Phishing', data: last7.map(d => Math.floor(d.count * 0.14)), borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.08)', borderWidth: 2, fill: true, tension: 0.4, pointBackgroundColor: '#ef4444', pointRadius: 3 },
    { label: 'Safe',     data: last7.map(d => Math.floor(d.count * 0.77)), borderColor: '#00ff88', backgroundColor: 'rgba(0,255,136,0.06)', borderWidth: 2, fill: true, tension: 0.4, pointBackgroundColor: '#00ff88', pointRadius: 3 },
  ]};

  const Panel = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div style={{ background: 'rgba(5,12,20,0.8)', border: '1px solid rgba(0,255,136,0.1)', borderRadius: 12, padding: 22 }}>
      <div style={{ fontFamily: '"Courier New",monospace', fontSize: 9, color: 'rgba(0,255,136,0.6)', letterSpacing: '0.2em', marginBottom: 16 }}>{title}</div>
      {children}
    </div>
  );

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', background: '#05080f', padding: '36px 24px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontFamily: '"Courier New",monospace', fontSize: 10, color: 'rgba(0,255,136,0.5)', letterSpacing: '0.25em', marginBottom: 8 }}>■ SYSTEM ANALYTICS</div>
          <h1 style={{ fontFamily: '"Courier New",monospace', fontSize: 26, fontWeight: 700, color: '#e8f0ec' }}>Threat Intelligence Dashboard</h1>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14, marginBottom: 24 }}>
          <StatCard label="TOTAL SCANNED"     value={stats.total_scanned}     color="#60a5fa" icon="🔍" sublabel="All time"/>
          <StatCard label="PHISHING DETECTED" value={stats.phishing_detected} color="#ef4444" icon="🎣" sublabel={`${((stats.phishing_detected/stats.total_scanned)*100).toFixed(1)}% of total`}/>
          <StatCard label="SAFE WEBSITES"     value={stats.safe_sites}        color="#00ff88" icon="✓"  sublabel={`${((stats.safe_sites/stats.total_scanned)*100).toFixed(1)}% of total`}/>
          <StatCard label="SUSPICIOUS"        value={stats.suspicious_found}  color="#fbbf24" icon="⚠"  sublabel="Require review"/>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 14, marginBottom: 14 }}>
          <Panel title="DAILY SCAN VOLUME — LAST 7 DAYS">
            <div style={{ height: 220 }}><Bar data={bar} options={{ ...chartBase, scales: { x: axis, y: { ...axis, beginAtZero: true } } }}/></div>
          </Panel>
          <Panel title="DETECTION BREAKDOWN">
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Doughnut data={donut} options={{ ...chartBase, cutout: '68%', plugins: { ...chartBase.plugins, legend: { display: true, position: 'bottom', labels: { color: 'rgba(150,180,160,0.7)', font: { size: 9 }, boxWidth: 10, padding: 14 } } } }}/>
            </div>
          </Panel>
        </div>

        <Panel title="SAFE VS PHISHING TREND — LAST 7 DAYS">
          <div style={{ height: 200 }}>
            <Line data={line} options={{ ...chartBase, plugins: { ...chartBase.plugins, legend: { display: true, position: 'top' as const, labels: { color: 'rgba(150,180,160,0.7)', font: { size: 9 }, boxWidth: 20, padding: 16, usePointStyle: true } } }, scales: { x: axis, y: { ...axis, beginAtZero: true } } }}/>
          </div>
        </Panel>
      </div>
    </div>
  );
};
