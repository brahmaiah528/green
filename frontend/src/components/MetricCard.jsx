import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function MetricCard({ icon: Icon, label, value, unit, color = '#10b981', trend, trendLabel, glow = false, size = 'normal' }) {
  const colorMap = {
    green: '#10b981',
    cyan: '#06b6d4',
    amber: '#f59e0b',
    rose: '#f43f5e',
    purple: '#a855f7',
    blue: '#3b82f6'
  };
  const resolvedColor = colorMap[color] || color;

  return (
    <div className="glass-panel glass-panel-interactive" style={{
      boxShadow: glow ? `0 10px 30px -10px rgba(0,0,0,0.5), 0 0 30px -10px ${resolvedColor}` : 'var(--shadow-card)',
      borderColor: glow ? `${resolvedColor}33` : undefined,
      cursor: 'default'
    }}>
      {/* Top row: Icon + Trend */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{
          width: 44, height: 44,
          background: `${resolvedColor}1a`,
          border: `1px solid ${resolvedColor}33`,
          borderRadius: 12,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0
        }}>
          {Icon && <Icon size={22} color={resolvedColor} />}
        </div>
        {trend !== undefined && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 4,
            padding: '3px 8px',
            borderRadius: 'var(--radius-full)',
            background: trend > 0 ? 'rgba(16,185,129,0.12)' : trend < 0 ? 'rgba(244,63,94,0.12)' : 'rgba(100,116,139,0.12)',
            fontSize: '0.75rem',
            fontWeight: 700,
            color: trend > 0 ? '#34d399' : trend < 0 ? '#fb7185' : '#94a3b8'
          }}>
            {trend > 0 ? <TrendingUp size={12} /> : trend < 0 ? <TrendingDown size={12} /> : <Minus size={12} />}
            {trendLabel || (trend > 0 ? `+${trend}%` : `${trend}%`)}
          </div>
        )}
      </div>

      {/* Value */}
      <div style={{
        fontFamily: 'var(--font-heading)',
        fontSize: size === 'large' ? '2.4rem' : '1.9rem',
        fontWeight: 800,
        lineHeight: 1,
        marginBottom: 8,
        color: 'var(--text-primary)',
        letterSpacing: '-0.03em'
      }}>
        <span style={{ color: resolvedColor }}>{value}</span>
        {unit && <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-secondary)', marginLeft: 4 }}>{unit}</span>}
      </div>

      {/* Label */}
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '0.01em' }}>
        {label}
      </div>
    </div>
  );
}
