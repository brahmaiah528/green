import React, { useState } from 'react';
import { Zap, MapPin, Plug, Power, AlertTriangle, CheckCircle, Clock, Activity } from 'lucide-react';
import { api } from '../services/api';

function StationCard({ station, onUpdate }) {
  const [loading, setLoading] = useState(false);

  const statusConfig = {
    available: { label: 'Available', className: 'status-available', dotClass: 'pulse-dot-green', icon: CheckCircle },
    charging: { label: 'Charging', className: 'status-charging', dotClass: 'pulse-dot-cyan', icon: Activity },
    fault: { label: 'Fault', className: 'status-fault', dotClass: 'pulse-dot-red', icon: AlertTriangle },
    reserved: { label: 'Reserved', className: 'status-reserved', dotClass: null, icon: Clock },
    offline: { label: 'Offline', className: 'status-fault', dotClass: null, icon: AlertTriangle },
  };

  const cfg = statusConfig[station.status] || statusConfig.available;
  const StatusIcon = cfg.icon;
  const powerPct = station.power_rating_kw > 0 ? (station.current_power_kw / station.power_rating_kw) * 100 : 0;

  const handleStartStop = async () => {
    setLoading(true);
    try {
      const newStatus = station.status === 'available' ? 'charging' : 'available';
      await api.updateStationStatus(station.id, newStatus);
      onUpdate?.();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{
      borderColor: station.status === 'charging' ? 'rgba(6,182,212,0.25)' :
                   station.status === 'fault' ? 'rgba(244,63,94,0.25)' :
                   station.status === 'available' ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.06)',
      transition: 'all 0.25s ease'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 2, fontFamily: 'var(--font-heading)' }}>
            {station.name}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)', fontSize: '0.75rem' }}>
            <MapPin size={11} />
            {station.location || 'General Bay'}
          </div>
        </div>
        <div className={`status-pill ${cfg.className}`}>
          {cfg.dotClass && <div className={`pulse-dot ${cfg.dotClass}`} style={{ width: 7, height: 7 }} />}
          {cfg.label}
        </div>
      </div>

      {/* Power Bar */}
      {station.status === 'charging' && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Active Power</span>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
              {station.current_power_kw?.toFixed(1)} kW
            </span>
          </div>
          <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${Math.min(100, powerPct)}%`,
              background: 'linear-gradient(90deg, #06b6d4, #38bdf8)',
              borderRadius: 4,
              boxShadow: '0 0 8px rgba(6,182,212,0.5)',
              transition: 'width 0.5s ease'
            }} />
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 3, textAlign: 'right' }}>
            Max: {station.power_rating_kw} kW
          </div>
        </div>
      )}

      {/* Station Info */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '8px 10px' }}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Connector</div>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            <Plug size={11} style={{ marginRight: 4 }} />
            {station.connector_type}
          </div>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '8px 10px' }}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Rated Power</div>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            <Zap size={11} style={{ marginRight: 4, color: '#f59e0b' }} />
            {station.power_rating_kw} kW
          </div>
        </div>
      </div>

      {/* Station Code & Action */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.05)', padding: '3px 8px', borderRadius: 6 }}>
          {station.station_code}
        </span>
        {station.status !== 'fault' && station.status !== 'offline' && (
          <button
            onClick={handleStartStop}
            disabled={loading}
            className={`btn ${station.status === 'charging' ? 'btn-danger' : 'btn-primary'}`}
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
          >
            <Power size={13} />
            {loading ? '...' : station.status === 'charging' ? 'Stop' : 'Start'}
          </button>
        )}
        {(station.status === 'fault') && (
          <span style={{ fontSize: '0.75rem', color: '#fb7185', background: 'rgba(244,63,94,0.1)', padding: '4px 10px', borderRadius: 6, fontWeight: 600 }}>
            ⚠ Maintenance
          </span>
        )}
      </div>
    </div>
  );
}

export default function ChargerGrid({ stations = [], onRefresh }) {
  const availableCount = stations.filter(s => s.status === 'available').length;
  const chargingCount = stations.filter(s => s.status === 'charging').length;
  const faultCount = stations.filter(s => s.status === 'fault').length;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 700, marginBottom: 4 }}>
            EV Charging Bays
          </h2>
          <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem' }}>
            <span style={{ color: '#34d399' }}>● {availableCount} Available</span>
            <span style={{ color: '#38bdf8' }}>● {chargingCount} Charging</span>
            {faultCount > 0 && <span style={{ color: '#fb7185' }}>● {faultCount} Fault</span>}
          </div>
        </div>
        <button onClick={onRefresh} className="btn btn-secondary" style={{ padding: '7px 14px', fontSize: '0.8rem' }}>
          <Activity size={14} /> Refresh
        </button>
      </div>
      <div className="chargers-grid">
        {stations.map(station => (
          <StationCard key={station.id} station={station} onUpdate={onRefresh} />
        ))}
      </div>
    </div>
  );
}
