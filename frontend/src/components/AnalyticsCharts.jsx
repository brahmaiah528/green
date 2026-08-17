import React, { useMemo } from 'react';

function Sparkline({ data = [], color = '#10b981', width = 200, height = 60, areaFill = true }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 4;
  const xs = data.map((_, i) => pad + (i / (data.length - 1)) * (width - 2 * pad));
  const ys = data.map(v => height - pad - ((v - min) / range) * (height - 2 * pad));

  const linePath = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${xs[xs.length - 1].toFixed(1)},${height} L${xs[0].toFixed(1)},${height} Z`;

  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {areaFill && <path d={areaPath} fill={`url(#grad-${color.replace('#', '')})`} />}
      <path d={linePath} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Last point dot */}
      <circle cx={xs[xs.length - 1]} cy={ys[ys.length - 1]} r="4" fill={color} style={{ filter: `drop-shadow(0 0 5px ${color})` }} />
    </svg>
  );
}

export default function AnalyticsCharts({ history = [], analytics = {} }) {
  const solar = useMemo(() => history.map(h => h.solar_generation || 0), [history]);
  const wind = useMemo(() => history.map(h => h.wind_generation || 0), [history]);
  const consumption = useMemo(() => history.map(h => h.total_consumption || 0), [history]);
  const battery = useMemo(() => history.map(h => h.battery_level || 0), [history]);

  const labels = useMemo(() =>
    history.map(h => {
      const d = new Date(h.timestamp);
      return `${d.getHours().toString().padStart(2, '0')}:00`;
    }), [history]);

  const solarTotal = analytics.solar_generation_kwh || 320;
  const windTotal = analytics.wind_generation_kwh || 165;
  const greenTotal = solarTotal + windTotal;
  const solarPct = Math.round((solarTotal / greenTotal) * 100);
  const windPct = 100 - solarPct;

  const greenUtil = analytics.green_utilization_percent || 96.2;
  const co2 = analytics.co2_avoided_kg || 203.7;

  return (
    <div className="glass-panel">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: 700 }}>
          Energy Analytics — 24h
        </h3>
        <div style={{ display: 'flex', gap: 14, fontSize: '0.78rem' }}>
          <span style={{ color: '#fbbf24' }}>━ Solar</span>
          <span style={{ color: '#34d399' }}>━ Wind</span>
          <span style={{ color: '#60a5fa' }}>━ Consumption</span>
        </div>
      </div>

      {/* Sparkline Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
        <div style={{ background: 'rgba(245,158,11,0.06)', borderRadius: 12, padding: '14px 14px 10px' }}>
          <div style={{ fontSize: '0.72rem', color: '#fbbf24', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Solar ☀️</div>
          <Sparkline data={solar} color="#f59e0b" width={130} height={50} />
          <div style={{ marginTop: 6, fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.15rem', color: '#fbbf24' }}>
            {solar[solar.length - 1] || 320} <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>kW</span>
          </div>
        </div>
        <div style={{ background: 'rgba(16,185,129,0.06)', borderRadius: 12, padding: '14px 14px 10px' }}>
          <div style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Wind 🌬</div>
          <Sparkline data={wind} color="#10b981" width={130} height={50} />
          <div style={{ marginTop: 6, fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.15rem', color: '#34d399' }}>
            {wind[wind.length - 1] || 165} <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>kW</span>
          </div>
        </div>
        <div style={{ background: 'rgba(59,130,246,0.06)', borderRadius: 12, padding: '14px 14px 10px' }}>
          <div style={{ fontSize: '0.72rem', color: '#60a5fa', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Load 🔋</div>
          <Sparkline data={consumption} color="#3b82f6" width={130} height={50} />
          <div style={{ marginTop: 6, fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.15rem', color: '#60a5fa' }}>
            {consumption[consumption.length - 1] || 360} <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>kW</span>
          </div>
        </div>
      </div>

      {/* Renewable Mix Donut + KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 20, alignItems: 'center' }}>
        {/* SVG Donut */}
        <svg width="110" height="110" viewBox="0 0 110 110">
          <circle cx="55" cy="55" r="42" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="14" />
          <circle cx="55" cy="55" r="42" fill="none" stroke="#f59e0b" strokeWidth="14"
            strokeDasharray={`${2 * Math.PI * 42 * solarPct / 100} ${2 * Math.PI * 42}`}
            strokeDashoffset={2 * Math.PI * 42 * 0.25}
            strokeLinecap="round"
          />
          <circle cx="55" cy="55" r="42" fill="none" stroke="#10b981" strokeWidth="14"
            strokeDasharray={`${2 * Math.PI * 42 * windPct / 100} ${2 * Math.PI * 42}`}
            strokeDashoffset={2 * Math.PI * 42 * (0.25 - solarPct / 100)}
            strokeLinecap="round"
          />
          <text x="55" y="50" textAnchor="middle" fill="white" fontSize="13" fontFamily="var(--font-heading)" fontWeight="800">{greenUtil}%</text>
          <text x="55" y="64" textAnchor="middle" fill="#94a3b8" fontSize="8.5">Green</text>
        </svg>

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div style={{ background: 'rgba(16,185,129,0.06)', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>CO₂ Avoided</div>
            <div style={{ fontWeight: 800, color: '#34d399', fontFamily: 'var(--font-heading)', fontSize: '1rem' }}>{co2} kg</div>
          </div>
          <div style={{ background: 'rgba(245,158,11,0.06)', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Solar Mix</div>
            <div style={{ fontWeight: 800, color: '#fbbf24', fontFamily: 'var(--font-heading)', fontSize: '1rem' }}>{solarPct}%</div>
          </div>
          <div style={{ background: 'rgba(168,85,247,0.06)', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2' }}>Sessions Today</div>
            <div style={{ fontWeight: 800, color: '#c084fc', fontFamily: 'var(--font-heading)', fontSize: '1rem' }}>{analytics.charging_sessions_today || 146}</div>
          </div>
          <div style={{ background: 'rgba(6,182,212,0.06)', borderRadius: 10, padding: '10px 12px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Savings</div>
            <div style={{ fontWeight: 800, color: '#38bdf8', fontFamily: 'var(--font-heading)', fontSize: '1rem' }}>${analytics.cost_savings_usd || '38.80'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
