import React, { useState } from 'react';
import { Zap, Shield, User, Lock, Mail, CheckCircle, ArrowRight, Eye, EyeOff, Sparkles, Building2, Car } from 'lucide-react';
import { api } from '../services/api';

export default function LoginPage({ onLoginSuccess, onCancel }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('operator');
  const [email, setEmail] = useState('operator@greenenergy.io');
  const [password, setPassword] = useState('password123');
  const [fullName, setFullName] = useState('Marcus Vance');
  const [role, setRole] = useState('operator');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const demoAccounts = [
    { role: 'operator', title: 'Operator', name: 'Marcus Vance', user: 'operator', email: 'operator@greenenergy.io', color: '#10b981', icon: Zap, desc: 'Real-time charging bay control & telemetry' },
    { role: 'admin', title: 'Admin', name: 'Sophia Turner', user: 'admin', email: 'admin@greenenergy.io', color: '#06b6d4', icon: Shield, desc: 'Full infrastructure & system configuration' },
    { role: 'ev_user', title: 'EV Driver', name: 'Alex Rivera', user: 'user_alex', email: 'alex.rivera@example.com', color: '#a855f7', icon: Car, desc: 'Smart charging session scheduling & wallet' },
    { role: 'utility_admin', title: 'Utility Lead', name: 'Elena Rostova', user: 'utility_lead', email: 'gridops@cleanpower.org', color: '#f59e0b', icon: Building2, desc: 'Grid demand response & tariff monitoring' }
  ];

  const handleSelectDemo = (demo) => {
    setUsername(demo.user);
    setEmail(demo.email);
    setPassword('password123');
    setFullName(demo.name);
    setRole(demo.role);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      if (isRegister) {
        const res = await api.register({ username, email, password, full_name: fullName, role });
        setSuccessMsg('Account created successfully! Logging you in...');
        setTimeout(() => {
          onLoginSuccess(res.user || { username, email, full_name: fullName, role });
        }, 800);
      } else {
        const res = await api.login(username, password, role);
        setSuccessMsg(`Welcome back, ${res.user?.full_name || username}!`);
        setTimeout(() => {
          onLoginSuccess(res.user || { username, email, full_name: fullName, role });
        }, 500);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      background: 'radial-gradient(ellipse at top, rgba(16,185,129,0.15) 0%, rgba(6,182,212,0.08) 40%, rgba(10,14,23,0.95) 100%)'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: 960,
        padding: 0,
        display: 'grid',
        gridTemplateColumns: '1fr',
        borderRadius: 24,
        overflow: 'hidden',
        border: '1px solid rgba(16,185,129,0.3)',
        boxShadow: '0 25px 60px -15px rgba(0,0,0,0.8), 0 0 50px -10px rgba(16,185,129,0.2)'
      }}>
        {/* Main Grid Wrapper */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))' }}>

          {/* Left Hero Sidebar */}
          <div style={{
            background: 'linear-gradient(145deg, rgba(17,24,39,0.95) 0%, rgba(15,23,42,0.98) 100%)',
            padding: '40px 36px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderRight: '1px solid rgba(255,255,255,0.08)'
          }}>
            <div>
              {/* Logo */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
                <div style={{
                  width: 44, height: 44,
                  background: 'linear-gradient(135deg, #10b981, #06b6d4)',
                  borderRadius: 12,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 0 25px rgba(16,185,129,0.5)'
                }}>
                  <Zap size={24} color="white" fill="white" />
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.3rem', letterSpacing: '-0.03em' }}>
                    <span className="text-gradient-green">Volt</span>Green
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                    Enterprise Renewable Ops
                  </div>
                </div>
              </div>

              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: 800, lineHeight: 1.25, marginBottom: 12 }}>
                Intelligent Green Energy & <span className="text-gradient-cyan">Smart EV Fleet</span> Control
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: 24 }}>
                Centralized monitoring of solar irradiance, wind generation, BESS facilities, and automated smart EV charging dispatch.
              </p>

              {/* 1-Click Demo Profiles */}
              <div style={{ marginTop: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: '#34d399', fontWeight: 700, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <Sparkles size={14} /> Quick Demo Logins
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {demoAccounts.map(d => (
                    <div
                      key={d.role}
                      onClick={() => handleSelectDemo(d)}
                      style={{
                        padding: '10px 14px',
                        background: role === d.role ? `${d.color}18` : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${role === d.role ? `${d.color}66` : 'rgba(255,255,255,0.06)'}`,
                        borderRadius: 12,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ background: `${d.color}22`, padding: 6, borderRadius: 8 }}>
                          <d.icon size={16} color={d.color} />
                        </div>
                        <div>
                          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'white' }}>{d.name}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{d.title} • {d.desc}</div>
                        </div>
                      </div>
                      {role === d.role && <CheckCircle size={16} color={d.color} />}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer note */}
            <div style={{ marginTop: 24, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              🔒 Protected by 256-bit JWT Encryption and Role-Based Access Control (RBAC).
            </div>
          </div>

          {/* Right Form Card */}
          <div style={{ padding: '40px 36px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {/* Toggle Tabs */}
            <div style={{
              display: 'flex',
              background: 'rgba(0,0,0,0.4)',
              borderRadius: 12,
              padding: 4,
              marginBottom: 28,
              border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <button
                type="button"
                onClick={() => { setIsRegister(false); setError(null); }}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  borderRadius: 10,
                  border: 'none',
                  background: !isRegister ? 'linear-gradient(135deg, #10b981, #059669)' : 'transparent',
                  color: !isRegister ? 'white' : 'var(--text-muted)',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setIsRegister(true); setError(null); }}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  borderRadius: 10,
                  border: 'none',
                  background: isRegister ? 'linear-gradient(135deg, #06b6d4, #0284c7)' : 'transparent',
                  color: isRegister ? 'white' : 'var(--text-muted)',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div style={{
                background: 'rgba(244,63,94,0.12)',
                border: '1px solid rgba(244,63,94,0.3)',
                color: '#fb7185',
                padding: '10px 14px',
                borderRadius: 10,
                fontSize: '0.82rem',
                marginBottom: 18
              }}>
                ⚠️ {error}
              </div>
            )}

            {successMsg && (
              <div style={{
                background: 'rgba(16,185,129,0.12)',
                border: '1px solid rgba(16,185,129,0.3)',
                color: '#34d399',
                padding: '10px 14px',
                borderRadius: 10,
                fontSize: '0.82rem',
                marginBottom: 18
              }}>
                ✓ {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {isRegister && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 }}>
                    Full Name
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: 12 }} />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      placeholder="e.g. Marcus Vance"
                      style={{
                        width: '100%',
                        padding: '10px 14px 10px 38px',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: 10,
                        color: 'white',
                        fontFamily: 'var(--font-sans)',
                        fontSize: '0.9rem',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 }}>
                  Username / ID
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: 12 }} />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="Enter username"
                    style={{
                      width: '100%',
                      padding: '10px 14px 10px 38px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 10,
                      color: 'white',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {isRegister && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 }}>
                    Email Address
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: 12 }} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="user@greenenergy.io"
                      style={{
                        width: '100%',
                        padding: '10px 14px 10px 38px',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: 10,
                        color: 'white',
                        fontFamily: 'var(--font-sans)',
                        fontSize: '0.9rem',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} color="#64748b" style={{ position: 'absolute', left: 12, top: 12 }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    style={{
                      width: '100%',
                      padding: '10px 38px 10px 38px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 10,
                      color: 'white',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute', right: 10, top: 10,
                      background: 'transparent', border: 'none',
                      color: '#64748b', cursor: 'pointer'
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 6, fontWeight: 600 }}>
                  Account Role
                </label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    background: 'rgba(17,24,39,0.95)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 10,
                    color: 'white',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.88rem',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="operator">⚡ Charging Operator (Station Ops)</option>
                  <option value="admin">🛡️ System Administrator (Full Access)</option>
                  <option value="ev_user">🚗 EV Driver (Charging Sessions)</option>
                  <option value="utility_admin">🏢 Utility Provider (Grid Management)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '12px',
                  fontSize: '0.95rem',
                  marginTop: 8,
                  background: isRegister ? 'linear-gradient(135deg, #06b6d4, #0284c7)' : 'linear-gradient(135deg, #10b981, #059669)'
                }}
              >
                {loading ? 'Authenticating...' : isRegister ? 'Create Green Account' : 'Sign In to Dashboard'}
                <ArrowRight size={16} />
              </button>

              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="btn btn-secondary"
                  style={{ width: '100%', padding: '10px', fontSize: '0.85rem' }}
                >
                  Return to Live Dashboard
                </button>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
