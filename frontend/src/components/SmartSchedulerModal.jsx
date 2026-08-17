import React, { useState } from 'react';
import { Calendar, Leaf, Zap, TrendingUp, X } from 'lucide-react';
import { api } from '../services/api';

export default function SmartSchedulerModal({ onClose }) {
  const [targetKwh, setTargetKwh] = useState(45);
  const [maxPower, setMaxPower] = useState(50);
  const [hours, setHours] = useState(6);
  const [mode, setMode] = useState('pure_green');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCalculate = async () => {
    setLoading(true);
    try {
      const result = await api.getSmartSchedule(targetKwh, maxPower, hours, mode);
      setPlan(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const modeColors = {
    pure_green: '#10b981',
    balanced: '#06b6d4',
    fast_boost: '#f59e0b'
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 500,
      background: 'rgba(0,0,0,0.7)',
      backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="glass-panel" style={{
        width: '100%', maxWidth: 680,
        maxHeight: '90vh', overflowY: 'auto',
        border: '1px solid rgba(16,185,129,0.3)',
        boxShadow: '0 25px 60px rgba(0,0,0,0.6), 0 0 40px rgba(16,185,129,0.15)'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)', width: 38, height: 38, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Leaf size={18} color="white" />
            </div>
            <div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.1rem' }}>Smart Green Scheduler</h3>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Optimize charging around renewable energy peaks</div>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-secondary btn-icon">
            <X size={16} />
          </button>
        </div>

        {/* Controls */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 }}>
              Target Energy (kWh)
            </label>
            <input type="number" value={targetKwh} onChange={e => setTargetKwh(Number(e.target.value))} min={5} max={300}
              style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 14px', color: 'white', fontFamily: 'var(--font-mono)', fontSize: '0.95rem', outline: 'none' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 }}>
              Max Power (kW)
            </label>
            <input type="number" value={maxPower} onChange={e => setMaxPower(Number(e.target.value))} min={3} max={350}
              style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 14px', color: 'white', fontFamily: 'var(--font-mono)', fontSize: '0.95rem', outline: 'none' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 }}>
              Time Horizon (hours)
            </label>
            <input type="number" value={hours} onChange={e => setHours(Number(e.target.value))} min={1} max={24}
              style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 14px', color: 'white', fontFamily: 'var(--font-mono)', fontSize: '0.95rem', outline: 'none' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 }}>
              Optimization Mode
            </label>
            <select value={mode} onChange={e => setMode(e.target.value)}
              style={{ width: '100%', background: 'rgba(17,24,39,0.9)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 14px', color: 'white', fontFamily: 'var(--font-sans)', fontSize: '0.88rem', outline: 'none', cursor: 'pointer' }}>
              <option value="pure_green">🌿 Pure Green (Max Renewables)</option>
              <option value="balanced">⚖️ Balanced (Cost + Green)</option>
              <option value="fast_boost">⚡ Fast Boost (Maximum Speed)</option>
            </select>
          </div>
        </div>

        <button onClick={handleCalculate} disabled={loading} className="btn btn-primary" style={{ width: '100%', marginBottom: 24, padding: '12px', fontSize: '0.95rem' }}>
          <TrendingUp size={16} />
          {loading ? 'Computing Optimal Schedule...' : 'Calculate Green Charging Plan'}
        </button>

        {/* Results */}
        {plan && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
              <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 12, padding: '14px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>Fulfillment</div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.4rem', color: '#34d399' }}>{plan.fulfillment_rate_percent}%</div>
              </div>
              <div style={{ background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.2)', borderRadius: 12, padding: '14px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>CO₂ Saved</div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.4rem', color: '#38bdf8' }}>{plan.co2_saved_kg} <span style={{ fontSize: '0.8rem', color: '#64748b' }}>kg</span></div>
              </div>
              <div style={{ background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.2)', borderRadius: 12, padding: '14px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>Est. Cost</div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.4rem', color: '#c084fc' }}>${plan.estimated_total_cost_usd}</div>
              </div>
            </div>

            {/* Schedule slots */}
            <div style={{ maxHeight: 260, overflowY: 'auto' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 10, fontWeight: 600 }}>
                Charging Timeline ({plan.schedule_slots?.length} slots)
              </div>
              {plan.schedule_slots?.map(slot => (
                <div key={slot.slot_index} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '8px 10px',
                  background: slot.is_charging ? 'rgba(16,185,129,0.06)' : 'rgba(255,255,255,0.02)',
                  borderRadius: 8, marginBottom: 4,
                  borderLeft: `3px solid ${slot.is_charging ? modeColors[mode] : 'rgba(100,116,139,0.2)'}`,
                  opacity: slot.is_charging ? 1 : 0.5
                }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#94a3b8', minWidth: 42 }}>{slot.time_label}</span>
                  <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 4 }}>
                    <div style={{ height: '100%', width: `${slot.green_energy_index}%`, background: `linear-gradient(90deg, ${modeColors[mode]}, ${modeColors[mode]}88)`, borderRadius: 4 }} />
                  </div>
                  <span style={{ fontSize: '0.78rem', color: slot.is_charging ? modeColors[mode] : '#64748b', fontFamily: 'var(--font-mono)', minWidth: 54 }}>{slot.allocated_power_kw} kW</span>
                  <span style={{ fontSize: '0.72rem', color: '#64748b', minWidth: 50 }}>{slot.energy_delivered_kwh} kWh</span>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: slot.green_energy_index > 65 ? '#34d399' : '#94a3b8', minWidth: 30 }}>{slot.green_energy_index}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
