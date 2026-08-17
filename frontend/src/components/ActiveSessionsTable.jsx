import React from 'react';
import { Zap, Clock, Leaf, DollarSign, Battery, StopCircle } from 'lucide-react';
import { api } from '../services/api';

export default function ActiveSessionsTable({ sessions = [], onRefresh }) {
  const handleStop = async (sessionId) => {
    await api.stopSession(sessionId);
    onRefresh?.();
  };

  if (!sessions.length) {
    return (
      <div className="glass-panel" style={{ textAlign: 'center', padding: 40 }}>
        <Zap size={36} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No active charging sessions</div>
      </div>
    );
  }

  return (
    <div className="glass-panel">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: 700 }}>
          Active Charging Sessions
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="pulse-dot pulse-dot-cyan" style={{ width: 8, height: 8 }} />
          <span style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 600 }}>{sessions.length} Active</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sessions.map(session => {
          const socGain = session.current_soc_percent - session.initial_soc_percent;
          return (
            <div key={session.id} style={{
              background: 'rgba(6,182,212,0.05)',
              border: '1px solid rgba(6,182,212,0.15)',
              borderRadius: 12,
              padding: '14px 16px'
            }}>
              {/* Top row: Vehicle + Status + Stop */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', fontFamily: 'var(--font-heading)' }}>
                    {session.vehicle_model}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: 1 }}>
                    {session.session_uid} · {session.station_name}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="status-pill status-charging">
                    <div className="pulse-dot pulse-dot-cyan" style={{ width: 7, height: 7 }} />
                    Charging
                  </div>
                  <button
                    onClick={() => handleStop(session.id)}
                    className="btn btn-danger btn-icon"
                    title="Stop session"
                  >
                    <StopCircle size={15} />
                  </button>
                </div>
              </div>

              {/* SoC Progress Bar */}
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Battery State of Charge</span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
                    {session.initial_soc_percent}% → <span style={{ color: '#a3e635' }}>{session.current_soc_percent}%</span>
                    &nbsp;<span style={{ color: '#34d399', fontSize: '0.7rem' }}>(+{socGain}%)</span>
                  </span>
                </div>
                <div style={{ height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden', position: 'relative' }}>
                  <div style={{
                    position: 'absolute', left: 0, top: 0,
                    height: '100%',
                    width: `${session.initial_soc_percent}%`,
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: 4
                  }} />
                  <div style={{
                    position: 'absolute', left: 0, top: 0,
                    height: '100%',
                    width: `${session.current_soc_percent}%`,
                    background: 'linear-gradient(90deg, #06b6d4, #10b981)',
                    borderRadius: 4,
                    boxShadow: '0 0 8px rgba(16,185,129,0.5)',
                    transition: 'width 0.5s ease'
                  }} />
                </div>
              </div>

              {/* Stats Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Energy</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#38bdf8', fontFamily: 'var(--font-mono)', marginTop: 2 }}>{session.energy_delivered_kwh} <span style={{ fontSize: '0.65rem', color: '#64748b' }}>kWh</span></div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Power</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#fbbf24', fontFamily: 'var(--font-mono)', marginTop: 2 }}>{session.charging_power_kw} <span style={{ fontSize: '0.65rem', color: '#64748b' }}>kW</span></div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Green %</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#34d399', fontFamily: 'var(--font-mono)', marginTop: 2 }}>{session.green_energy_percentage}%</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Cost</div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#c084fc', fontFamily: 'var(--font-mono)', marginTop: 2 }}>${session.total_cost}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
