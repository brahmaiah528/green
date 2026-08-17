import React, { useState, useEffect } from 'react';
import { Zap, Bell, Activity, Menu, X, Wifi, Shield } from 'lucide-react';
import { api } from '../services/api';

export default function Navbar({ alerts = [], onToggleMobile }) {
  const [time, setTime] = useState(new Date());
  const [showAlerts, setShowAlerts] = useState(false);
  const [systemStatus, setSystemStatus] = useState('online');

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const unreadCount = alerts.filter(a => !a.is_read).length;

  return (
    <nav style={{
      background: 'rgba(10,14,23,0.9)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      padding: '0 24px',
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 2px 20px rgba(0,0,0,0.3)'
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 38, height: 38,
          background: 'linear-gradient(135deg, #10b981, #06b6d4)',
          borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 20px rgba(16,185,129,0.4)'
        }}>
          <Zap size={20} color="white" fill="white" />
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.03em' }}>
            <span className="text-gradient-green">Volt</span>Green
          </div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Smart EV & Renewable Ops
          </div>
        </div>
      </div>

      {/* Center: Live Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(16,185,129,0.08)',
          border: '1px solid rgba(16,185,129,0.2)',
          borderRadius: 'var(--radius-full)',
          padding: '6px 14px'
        }}>
          <div className="pulse-dot pulse-dot-green" />
          <span style={{ fontSize: '0.8rem', color: '#34d399', fontWeight: 600 }}>Grid: Online</span>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(6,182,212,0.08)',
          border: '1px solid rgba(6,182,212,0.2)',
          borderRadius: 'var(--radius-full)',
          padding: '6px 14px'
        }}>
          <Activity size={14} color="#38bdf8" />
          <span style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 600 }}>
            {time.toLocaleTimeString('en-GB')}
          </span>
        </div>
      </div>

      {/* Right: Alerts + Role */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Alerts Bell */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            style={{
              background: unreadCount > 0 ? 'rgba(244,63,94,0.15)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${unreadCount > 0 ? 'rgba(244,63,94,0.3)' : 'rgba(255,255,255,0.08)'}`,
              borderRadius: 10,
              padding: '8px',
              cursor: 'pointer',
              color: 'var(--text-primary)',
              display: 'flex', alignItems: 'center'
            }}>
            <Bell size={18} />
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute', top: -4, right: -4,
                background: '#f43f5e',
                color: 'white',
                borderRadius: '50%',
                width: 18, height: 18,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.65rem', fontWeight: 700
              }}>{unreadCount}</span>
            )}
          </button>

          {showAlerts && (
            <div style={{
              position: 'absolute', top: 44, right: 0,
              background: 'rgba(17,24,39,0.98)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 14, padding: 4,
              minWidth: 320, zIndex: 200,
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
            }}>
              <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)', fontWeight: 700, fontSize: '0.85rem' }}>
                System Alerts
              </div>
              {alerts.map(alert => (
                <div key={alert.id} style={{
                  padding: '10px 14px',
                  borderRadius: 10,
                  margin: 4,
                  background: alert.severity === 'danger' ? 'rgba(244,63,94,0.08)' : alert.severity === 'success' ? 'rgba(16,185,129,0.08)' : 'rgba(59,130,246,0.08)',
                  borderLeft: `3px solid ${alert.severity === 'danger' ? '#f43f5e' : alert.severity === 'success' ? '#10b981' : '#3b82f6'}`
                }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 4 }}>{alert.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{alert.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User Role Badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(168,85,247,0.1)',
          border: '1px solid rgba(168,85,247,0.25)',
          borderRadius: 10, padding: '6px 12px'
        }}>
          <Shield size={14} color="#a855f7" />
          <span style={{ fontSize: '0.8rem', color: '#c084fc', fontWeight: 600 }}>Operator</span>
        </div>
      </div>
    </nav>
  );
}
