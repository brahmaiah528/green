import React from 'react';

export default function EnergyFlowVisualizer({ energy = {} }) {
  const solar = energy.solar_generation || 320;
  const wind = energy.wind_generation || 165;
  const battery = energy.battery_level || 78;
  const batteryFlow = energy.battery_flow_kw || 45;
  const evLoad = energy.ev_charging_load_kw || 295;
  const facilityLoad = energy.facility_load_kw || 65;
  const gridExport = energy.grid_export_kw || 80;
  const gridImport = energy.grid_import_kw || 0;
  const totalGreen = solar + wind;

  const flowColor = '#10b981';
  const cyanColor = '#06b6d4';
  const amberColor = '#f59e0b';
  const roseColor = '#f43f5e';

  return (
    <div className="glass-panel" style={{ height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: 700 }}>
          Live Energy Flow
        </h3>
        <div style={{
          fontSize: '0.75rem', color: '#34d399', fontWeight: 600,
          background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)',
          borderRadius: 'var(--radius-full)', padding: '3px 10px'
        }}>
          Real-time
        </div>
      </div>

      <svg viewBox="0 0 460 280" style={{ width: '100%', height: 'auto' }}>
        <defs>
          <filter id="glow-green">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="glow-cyan">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* ─── Solar Source ─── */}
        <g transform="translate(20, 20)">
          <rect x="0" y="0" width="90" height="60" rx="10" fill="rgba(245,158,11,0.12)" stroke="rgba(245,158,11,0.4)" strokeWidth="1.5" />
          <text x="45" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="var(--font-heading)" fontWeight="700">☀️ SOLAR</text>
          <text x="45" y="42" textAnchor="middle" fill="white" fontSize="16" fontFamily="var(--font-heading)" fontWeight="800">{solar}</text>
          <text x="45" y="56" textAnchor="middle" fill="#94a3b8" fontSize="9">kW</text>
        </g>

        {/* ─── Wind Source ─── */}
        <g transform="translate(20, 110)">
          <rect x="0" y="0" width="90" height="60" rx="10" fill="rgba(16,185,129,0.12)" stroke="rgba(16,185,129,0.4)" strokeWidth="1.5" />
          <text x="45" y="22" textAnchor="middle" fill="#34d399" fontSize="11" fontFamily="var(--font-heading)" fontWeight="700">🌬 WIND</text>
          <text x="45" y="42" textAnchor="middle" fill="white" fontSize="16" fontFamily="var(--font-heading)" fontWeight="800">{wind}</text>
          <text x="45" y="56" textAnchor="middle" fill="#94a3b8" fontSize="9">kW</text>
        </g>

        {/* ─── Flow lines: Solar → Hub ─── */}
        <line x1="110" y1="50" x2="195" y2="130" stroke={amberColor} strokeWidth="2" strokeOpacity="0.7" strokeDasharray="6,4" className="energy-flow-path" />
        {/* ─── Flow lines: Wind → Hub ─── */}
        <line x1="110" y1="140" x2="195" y2="140" stroke={flowColor} strokeWidth="2" strokeOpacity="0.7" strokeDasharray="6,4" className="energy-flow-path" />

        {/* ─── Central Hub ─── */}
        <g transform="translate(180, 100)">
          <rect x="0" y="0" width="100" height="80" rx="14" fill="rgba(16,185,129,0.15)" stroke="rgba(16,185,129,0.5)" strokeWidth="2" filter="url(#glow-green)" />
          <text x="50" y="22" textAnchor="middle" fill="#34d399" fontSize="9.5" fontFamily="var(--font-heading)" fontWeight="700">⚡ HUB</text>
          <text x="50" y="42" textAnchor="middle" fill="white" fontSize="15" fontFamily="var(--font-heading)" fontWeight="800">{totalGreen}</text>
          <text x="50" y="57" textAnchor="middle" fill="#94a3b8" fontSize="8.5">kW Green</text>
          <text x="50" y="72" textAnchor="middle" fill="#a3e635" fontSize="8" fontWeight="600">100% Renewable</text>
        </g>

        {/* ─── Battery Storage ─── */}
        <g transform="translate(175, 210)">
          <rect x="0" y="0" width="110" height="60" rx="10" fill="rgba(168,85,247,0.12)" stroke="rgba(168,85,247,0.4)" strokeWidth="1.5" />
          <text x="55" y="20" textAnchor="middle" fill="#c084fc" fontSize="9.5" fontFamily="var(--font-heading)" fontWeight="700">🔋 BATTERY</text>
          <text x="55" y="38" textAnchor="middle" fill="white" fontSize="15" fontFamily="var(--font-heading)" fontWeight="800">{battery}%</text>
          <text x="55" y="53" textAnchor="middle" fill="#94a3b8" fontSize="8.5">{batteryFlow > 0 ? `+${batteryFlow}` : batteryFlow} kW {batteryFlow > 0 ? 'Charging' : 'Discharging'}</text>
        </g>

        {/* Hub ↕ Battery */}
        <line x1="230" y1="180" x2="230" y2="210" stroke="#a855f7" strokeWidth="2" strokeOpacity="0.6" strokeDasharray="6,4" className="energy-flow-path" />

        {/* ─── EV Chargers ─── */}
        <g transform="translate(340, 60)">
          <rect x="0" y="0" width="100" height="70" rx="10" fill="rgba(6,182,212,0.12)" stroke="rgba(6,182,212,0.4)" strokeWidth="1.5" filter="url(#glow-cyan)" />
          <text x="50" y="21" textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontFamily="var(--font-heading)" fontWeight="700">🚗 EV CHARGERS</text>
          <text x="50" y="40" textAnchor="middle" fill="white" fontSize="14" fontFamily="var(--font-heading)" fontWeight="800">{evLoad}</text>
          <text x="50" y="55" textAnchor="middle" fill="#94a3b8" fontSize="8.5">kW Active Load</text>
          <text x="50" y="66" textAnchor="middle" fill="#38bdf8" fontSize="8">16 Occupied</text>
        </g>
        {/* Hub → EV */}
        <line x1="280" y1="135" x2="340" y2="100" stroke={cyanColor} strokeWidth="2.5" strokeOpacity="0.8" strokeDasharray="6,4" className="energy-flow-path" />

        {/* ─── Facility Load ─── */}
        <g transform="translate(345, 170)">
          <rect x="0" y="0" width="100" height="60" rx="10" fill="rgba(59,130,246,0.1)" stroke="rgba(59,130,246,0.35)" strokeWidth="1.5" />
          <text x="50" y="20" textAnchor="middle" fill="#60a5fa" fontSize="9.5" fontFamily="var(--font-heading)" fontWeight="700">🏢 FACILITY</text>
          <text x="50" y="38" textAnchor="middle" fill="white" fontSize="14" fontFamily="var(--font-heading)" fontWeight="800">{facilityLoad}</text>
          <text x="50" y="53" textAnchor="middle" fill="#94a3b8" fontSize="8.5">kW Building Load</text>
        </g>
        {/* Hub → Facility */}
        <line x1="280" y1="152" x2="345" y2="195" stroke="#3b82f6" strokeWidth="1.5" strokeOpacity="0.6" strokeDasharray="6,4" className="energy-flow-path" />

        {/* ─── Grid Export indicator ─── */}
        {gridExport > 0 && (
          <>
            <text x="20" y="215" fill="#fbbf24" fontSize="9" fontFamily="var(--font-heading)" fontWeight="600">↑ Grid Export</text>
            <text x="20" y="228" fill="white" fontSize="13" fontFamily="var(--font-heading)" fontWeight="700">{gridExport} kW</text>
          </>
        )}
        {gridImport > 0 && (
          <>
            <text x="20" y="215" fill="#f87171" fontSize="9" fontFamily="var(--font-heading)" fontWeight="600">↓ Grid Import</text>
            <text x="20" y="228" fill="white" fontSize="13" fontFamily="var(--font-heading)" fontWeight="700">{gridImport} kW</text>
          </>
        )}
        {gridExport === 0 && gridImport === 0 && (
          <>
            <text x="20" y="215" fill="#94a3b8" fontSize="9" fontFamily="var(--font-heading)">Grid Balanced</text>
            <text x="20" y="230" fill="#34d399" fontSize="11" fontFamily="var(--font-heading)" fontWeight="700">✓ 100% Renewable</text>
          </>
        )}
      </svg>
    </div>
  );
}
