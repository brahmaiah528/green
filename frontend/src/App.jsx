import React, { useState, useEffect, useCallback } from 'react';
import './index.css';
import { api } from './services/api';
import Navbar from './components/Navbar';
import MetricCard from './components/MetricCard';
import EnergyFlowVisualizer from './components/EnergyFlowVisualizer';
import ChargerGrid from './components/ChargerGrid';
import AnalyticsCharts from './components/AnalyticsCharts';
import ActiveSessionsTable from './components/ActiveSessionsTable';
import SmartSchedulerModal from './components/SmartSchedulerModal';
import LoginPage from './components/LoginPage';
import {
  Sun, Wind, Battery, Zap, Activity, Leaf, AlertTriangle, Calendar, RefreshCw, LogIn, Lock
} from 'lucide-react';

export default function App() {
  const [energy, setEnergy] = useState({});
  const [stations, setStations] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [history, setHistory] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [showScheduler, setShowScheduler] = useState(false);
  const [showLoginPage, setShowLoginPage] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  // User Authentication State
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('voltgreen_user');
    return saved ? JSON.parse(saved) : {
      id: 2,
      username: 'operator',
      email: 'operator@greenenergy.io',
      full_name: 'Marcus Vance',
      role: 'operator'
    };
  });

  const fetchAll = useCallback(async () => {
    try {
      const [energyData, stationsData, sessionsData, historyData, analyticsData, alertsData] = await Promise.all([
        api.getCurrentEnergy(),
        api.getStations(),
        api.getSessions('active'),
        api.getEnergyHistory(24),
        api.getAnalytics(),
        api.getAlerts()
      ]);
      setEnergy(energyData);
      setStations(stationsData);
      setSessions(sessionsData);
      setHistory(historyData);
      setAnalytics(analyticsData);
      setAlerts(alertsData);
      setLastRefresh(new Date());
    } catch (e) {
      console.error('Error fetching data:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 30000);
    return () => clearInterval(interval);
  }, [fetchAll]);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('voltgreen_user', JSON.stringify(user));
    setShowLoginPage(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('voltgreen_user');
  };

  const solar = energy.solar_generation ?? 320;
  const wind = energy.wind_generation ?? 165;
  const battery = energy.battery_level ?? 78;
  const consumption = energy.total_consumption ?? 360;
  const evLoad = energy.ev_charging_load_kw ?? 295;
  const greenUtil = analytics.green_utilization_percent ?? 96.2;

  const tabs = [
    { key: 'dashboard', label: '⚡ Dashboard' },
    { key: 'chargers', label: '🚗 EV Chargers' },
    { key: 'sessions', label: '🔌 Sessions' },
    { key: 'analytics', label: '📊 Analytics' },
    { key: 'auth', label: '🔑 Login / Account' }
  ];

  if (showLoginPage) {
    return (
      <LoginPage
        onLoginSuccess={handleLoginSuccess}
        onCancel={() => setShowLoginPage(false)}
      />
    );
  }

  return (
    <div className="app-container">
      <Navbar
        alerts={alerts}
        currentUser={currentUser}
        onOpenLogin={() => setShowLoginPage(true)}
        onLogout={handleLogout}
      />

      {/* Tab Navigation */}
      <div style={{
        background: 'rgba(245, 241, 239, 0.9)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 10
      }}>
        <div style={{ display: 'flex', gap: 4 }}>
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => {
                if (tab.key === 'auth') {
                  setShowLoginPage(true);
                } else {
                  setActiveTab(tab.key);
                }
              }}
              style={{
                background: activeTab === tab.key && tab.key !== 'auth' ? 'rgba(59,130,246,0.20)' : 'transparent',
                border: 'none',
                borderBottom: `2px solid ${activeTab === tab.key && tab.key !== 'auth' ? '#10b981' : 'transparent'}`,
                color: activeTab === tab.key && tab.key !== 'auth' ? '#34d399' : 'var(--text-muted)',
                padding: '12px 18px',
                cursor: 'pointer',
                fontFamily: 'var(--font-sans)',
                fontWeight: activeTab === tab.key ? 700 : 500,
                fontSize: '0.85rem',
                transition: 'all 0.2s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Updated {lastRefresh.toLocaleTimeString('en-GB')}
          </span>
          <button onClick={fetchAll} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
            <RefreshCw size={13} /> Refresh
          </button>
          <button onClick={() => setShowScheduler(true)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.82rem' }}>
            <Calendar size={14} /> Smart Scheduler
          </button>
        </div>
      </div>

      <main className="main-content">
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, gap: 16 }}>
            <div style={{
              width: 48, height: 48, borderRadius: '50%',
              border: '3px solid rgba(16,185,129,0.2)',
              borderTopColor: '#10b981',
              animation: 'spin 0.8s linear infinite'
            }} />
            <span style={{ color: 'var(--text-secondary)' }}>Loading platform telemetry...</span>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
          <>
            {/* ── DASHBOARD TAB ── */}
            {activeTab === 'dashboard' && (
              <>
                {/* KPI Metrics Row */}
                <div className="metrics-grid">
                  <MetricCard icon={Sun} label="Solar Generation" value={solar} unit="kW" color="#f59e0b" trend={5} glow />
                  <MetricCard icon={Wind} label="Wind Generation" value={wind} unit="kW" color="green" trend={3} glow />
                  <MetricCard icon={Battery} label="Battery Storage" value={battery} unit="%" color="purple" trend={0} trendLabel="Stable" />
                  <MetricCard icon={Zap} label="EV Charging Load" value={evLoad} unit="kW" color="cyan" trend={-2} />
                  <MetricCard icon={Activity} label="Total Consumption" value={consumption} unit="kW" color="blue" />
                  <MetricCard icon={Leaf} label="Green Utilization" value={greenUtil} unit="%" color="green" trend={4} glow />
                </div>

                {/* Energy Flow + Analytics */}
                <div className="two-col-grid">
                  <EnergyFlowVisualizer energy={energy} />
                  <AnalyticsCharts history={history} analytics={analytics} />
                </div>

                {/* Active Sessions preview */}
                <ActiveSessionsTable sessions={sessions.slice(0, 3)} onRefresh={fetchAll} />
              </>
            )}

            {/* ── CHARGERS TAB ── */}
            {activeTab === 'chargers' && (
              <ChargerGrid stations={stations} onRefresh={fetchAll} />
            )}

            {/* ── SESSIONS TAB ── */}
            {activeTab === 'sessions' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 8 }}>
                  <MetricCard icon={Activity} label="Active Sessions" value={sessions.length} color="cyan" />
                  <MetricCard icon={Zap} label="Energy Today" value={analytics.renewable_energy_generated_kwh ?? 485} unit="kWh" color="green" />
                  <MetricCard icon={Battery} label="Sessions Today" value={analytics.charging_sessions_today ?? 146} color="purple" />
                </div>
                <ActiveSessionsTable sessions={sessions} onRefresh={fetchAll} />
              </>
            )}

            {/* ── ANALYTICS TAB ── */}
            {activeTab === 'analytics' && (
              <>
                <div className="metrics-grid">
                  <MetricCard icon={Leaf} label="Renewable Generated" value={analytics.renewable_energy_generated_kwh ?? 485} unit="kWh" color="green" trend={8} glow />
                  <MetricCard icon={Sun} label="Solar Today" value={analytics.solar_generation_kwh ?? 320} unit="kWh" color="#f59e0b" />
                  <MetricCard icon={Wind} label="Wind Today" value={analytics.wind_generation_kwh ?? 165} unit="kWh" color="green" />
                  <MetricCard icon={Activity} label="CO₂ Avoided" value={analytics.co2_avoided_kg ?? 203.7} unit="kg" color="cyan" trend={12} glow />
                  <MetricCard icon={Zap} label="Sessions Today" value={analytics.charging_sessions_today ?? 146} color="purple" />
                  <MetricCard icon={Battery} label="Cost Savings" value={`$${analytics.cost_savings_usd ?? '38.80'}`} color="amber" trend={6} />
                </div>
                <AnalyticsCharts history={history} analytics={analytics} />
              </>
            )}
          </>
        )}
      </main>

      {/* Smart Scheduler Modal */}
      {showScheduler && <SmartSchedulerModal onClose={() => setShowScheduler(false)} />}
    </div>
  );
}
