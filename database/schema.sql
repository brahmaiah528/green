-- ============================================================================
-- Green Energy Monitoring and Smart EV Charging Management Platform
-- Database Schema (PostgreSQL)
-- ============================================================================

-- Clean up existing tables
DROP TABLE IF EXISTS billing_records CASCADE;
DROP TABLE IF EXISTS system_notifications CASCADE;
DROP TABLE IF EXISTS charging_schedules CASCADE;
DROP TABLE IF EXISTS charging_sessions CASCADE;
DROP TABLE IF EXISTS charging_stations CASCADE;
DROP TABLE IF EXISTS energy_readings CASCADE;
DROP TABLE IF EXISTS battery_storage CASCADE;
DROP TABLE IF EXISTS energy_sources CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(80) UNIQUE NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120),
    role VARCHAR(30) DEFAULT 'operator' CHECK (role IN ('admin', 'operator', 'ev_user', 'utility_admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Energy Sources (Solar Arrays, Wind Turbines, Grid Tie)
CREATE TABLE energy_sources (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    source_type VARCHAR(50) NOT NULL CHECK (source_type IN ('solar', 'wind', 'hydro', 'grid')),
    capacity_kw NUMERIC(10, 2) NOT NULL,
    location VARCHAR(150),
    is_active BOOLEAN DEFAULT TRUE,
    installed_at DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Battery Storage Facilities
CREATE TABLE battery_storage (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    total_capacity_kwh NUMERIC(10, 2) NOT NULL,
    current_charge_kwh NUMERIC(10, 2) NOT NULL,
    max_charge_rate_kw NUMERIC(10, 2) NOT NULL,
    max_discharge_rate_kw NUMERIC(10, 2) NOT NULL,
    status VARCHAR(30) DEFAULT 'idle' CHECK (status IN ('charging', 'discharging', 'idle', 'maintenance')),
    health_percentage NUMERIC(5, 2) DEFAULT 100.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. EV Charging Stations
CREATE TABLE charging_stations (
    id SERIAL PRIMARY KEY,
    station_code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(120) NOT NULL,
    location VARCHAR(150),
    power_rating_kw NUMERIC(8, 2) NOT NULL,
    connector_type VARCHAR(50) NOT NULL, -- Type 2, CCS2, CHAdeMO, Tesla
    status VARCHAR(30) DEFAULT 'available' CHECK (status IN ('available', 'charging', 'fault', 'reserved', 'offline')),
    current_power_kw NUMERIC(8, 2) DEFAULT 0.0,
    firmware_version VARCHAR(30) DEFAULT 'v2.4.1',
    last_heartbeat TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Charging Sessions
CREATE TABLE charging_sessions (
    id SERIAL PRIMARY KEY,
    session_uid VARCHAR(64) UNIQUE NOT NULL,
    station_id INT REFERENCES charging_stations(id) ON DELETE CASCADE,
    user_id INT REFERENCES users(id) ON DELETE SET NULL,
    vehicle_model VARCHAR(100),
    start_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP WITH TIME ZONE,
    initial_soc_percent INT CHECK (initial_soc_percent >= 0 AND initial_soc_percent <= 100),
    current_soc_percent INT CHECK (current_soc_percent >= 0 AND current_soc_percent <= 100),
    energy_delivered_kwh NUMERIC(10, 2) DEFAULT 0.0,
    charging_power_kw NUMERIC(8, 2) DEFAULT 0.0,
    green_energy_percentage NUMERIC(5, 2) DEFAULT 100.0,
    cost_per_kwh NUMERIC(6, 3) DEFAULT 0.250,
    total_cost NUMERIC(10, 2) DEFAULT 0.0,
    status VARCHAR(30) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled', 'faulted')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Periodic Energy Readings (Telemetry for Graphs & Analytics)
CREATE TABLE energy_readings (
    id SERIAL PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    solar_generation_kw NUMERIC(10, 2) NOT NULL DEFAULT 0.0,
    wind_generation_kw NUMERIC(10, 2) NOT NULL DEFAULT 0.0,
    battery_level_percent NUMERIC(5, 2) NOT NULL DEFAULT 0.0,
    battery_flow_kw NUMERIC(10, 2) NOT NULL DEFAULT 0.0, -- Positive: charging, Negative: discharging
    grid_import_kw NUMERIC(10, 2) NOT NULL DEFAULT 0.0,
    grid_export_kw NUMERIC(10, 2) NOT NULL DEFAULT 0.0,
    ev_charging_load_kw NUMERIC(10, 2) NOT NULL DEFAULT 0.0,
    facility_load_kw NUMERIC(10, 2) NOT NULL DEFAULT 0.0,
    total_consumption_kw NUMERIC(10, 2) NOT NULL DEFAULT 0.0
);

-- 7. Smart Charging Schedules
CREATE TABLE charging_schedules (
    id SERIAL PRIMARY KEY,
    station_id INT REFERENCES charging_stations(id) ON DELETE CASCADE,
    scheduled_start TIMESTAMP WITH TIME ZONE NOT NULL,
    scheduled_end TIMESTAMP WITH TIME ZONE NOT NULL,
    target_kwh NUMERIC(10, 2) NOT NULL,
    allocated_power_kw NUMERIC(8, 2) NOT NULL,
    priority_level INT DEFAULT 1 CHECK (priority_level BETWEEN 1 AND 5),
    mode VARCHAR(50) DEFAULT 'pure_green' CHECK (mode IN ('pure_green', 'balanced', 'fast_boost', 'off_peak')),
    status VARCHAR(30) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'deferred')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. System Notifications & Alerts
CREATE TABLE system_notifications (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(30) DEFAULT 'info' CHECK (severity IN ('info', 'success', 'warning', 'danger')),
    category VARCHAR(50) DEFAULT 'general' CHECK (category IN ('general', 'charger_fault', 'solar_peak', 'battery_low', 'grid_alert')),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Billing & Receipts
CREATE TABLE billing_records (
    id SERIAL PRIMARY KEY,
    invoice_number VARCHAR(64) UNIQUE NOT NULL,
    session_id INT REFERENCES charging_sessions(id) ON DELETE CASCADE,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    payment_method VARCHAR(50) DEFAULT 'GreenCard',
    payment_status VARCHAR(30) DEFAULT 'paid' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indices for rapid querying
CREATE INDEX idx_energy_readings_timestamp ON energy_readings(timestamp);
CREATE INDEX idx_charging_sessions_status ON charging_sessions(status);
CREATE INDEX idx_charging_stations_status ON charging_stations(status);
