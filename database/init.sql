-- ============================================================================
-- Green Energy Monitoring and Smart EV Charging Management Platform
-- Seed Data Initialization Script
-- ============================================================================

\i /docker-entrypoint-initdb.d/schema.sql;

-- Seed Users
INSERT INTO users (username, email, password_hash, full_name, role) VALUES
('admin', 'admin@greenenergy.io', 'pbkdf2:sha256:600000$saltsalt$hashedpassword123', 'Sophia Turner', 'admin'),
('operator1', 'operator@greenenergy.io', 'pbkdf2:sha256:600000$saltsalt$hashedpassword123', 'Marcus Vance', 'operator'),
('user_alex', 'alex.rivera@example.com', 'pbkdf2:sha256:600000$saltsalt$hashedpassword123', 'Alex Rivera', 'ev_user'),
('utility_lead', 'gridops@cleanpower.org', 'pbkdf2:sha256:600000$saltsalt$hashedpassword123', 'Elena Rostova', 'utility_admin');

-- Seed Energy Sources
INSERT INTO energy_sources (name, source_type, capacity_kw, location, is_active) VALUES
('Rooftop Solar Array Alpha', 'solar', 350.0, 'Zone 1 - Main Hub Roof', TRUE),
('Ground Solar Farm Beta', 'solar', 250.0, 'Zone 2 - South Field', TRUE),
('North Ridge Wind Turbine 1', 'wind', 150.0, 'Zone 3 - Hilltop North', TRUE),
('North Ridge Wind Turbine 2', 'wind', 150.0, 'Zone 3 - Hilltop North', TRUE),
('Regional Grid Interconnect', 'grid', 500.0, 'Substation Alpha', TRUE);

-- Seed Battery Storage
INSERT INTO battery_storage (name, total_capacity_kwh, current_charge_kwh, max_charge_rate_kw, max_discharge_rate_kw, status, health_percentage) VALUES
('Megapack BESS Unit-01', 500.0, 390.0, 150.0, 150.0, 'charging', 98.5),
('PowerVault BESS Unit-02', 300.0, 234.0, 100.0, 100.0, 'idle', 99.2);

-- Seed Charging Stations
INSERT INTO charging_stations (station_code, name, location, power_rating_kw, connector_type, status, current_power_kw) VALUES
('EV-STATION-01', 'HyperCharge Bay 1', 'Bay A - Fast DC Hub', 150.0, 'CCS2', 'charging', 112.5),
('EV-STATION-02', 'HyperCharge Bay 2', 'Bay A - Fast DC Hub', 150.0, 'CCS2', 'charging', 88.0),
('EV-STATION-03', 'EcoCharge Bay 3', 'Bay B - Solar Canopy', 50.0, 'Type 2', 'available', 0.0),
('EV-STATION-04', 'EcoCharge Bay 4', 'Bay B - Solar Canopy', 50.0, 'Type 2', 'charging', 44.2),
('EV-STATION-05', 'Tesla FastPort Bay 5', 'Bay C - Express Hub', 250.0, 'Tesla/NACS', 'charging', 185.0),
('EV-STATION-06', 'EcoCharge Bay 6', 'Bay B - Solar Canopy', 50.0, 'Type 2', 'available', 0.0),
('EV-STATION-07', 'HeavyDuty Truck Bay 7', 'Bay D - Fleet Depot', 350.0, 'CCS2', 'available', 0.0),
('EV-STATION-08', 'EcoCharge Bay 8', 'Bay B - Solar Canopy', 22.0, 'Type 2', 'fault', 0.0);

-- Seed Charging Sessions
INSERT INTO charging_sessions (session_uid, station_id, user_id, vehicle_model, start_time, initial_soc_percent, current_soc_percent, energy_delivered_kwh, charging_power_kw, green_energy_percentage, cost_per_kwh, total_cost, status) VALUES
('sess_98234a1', 1, 3, 'Porsche Taycan 4S', NOW() - INTERVAL '42 minutes', 24, 68, 48.6, 112.5, 96.5, 0.22, 10.69, 'active'),
('sess_98234a2', 2, 3, 'Hyundai Ioniq 5', NOW() - INTERVAL '28 minutes', 38, 71, 32.4, 88.0, 100.0, 0.20, 6.48, 'active'),
('sess_98234a4', 4, 3, 'Tesla Model Y', NOW() - INTERVAL '1 hour 15 minutes', 15, 82, 52.8, 44.2, 94.0, 0.22, 11.62, 'active'),
('sess_98234a5', 5, 3, 'Lucid Air Grand Touring', NOW() - INTERVAL '18 minutes', 42, 79, 58.2, 185.0, 98.0, 0.25, 14.55, 'active');

-- Seed Energy Readings (24h hourly history)
INSERT INTO energy_readings (timestamp, solar_generation_kw, wind_generation_kw, battery_level_percent, battery_flow_kw, grid_import_kw, grid_export_kw, ev_charging_load_kw, facility_load_kw, total_consumption_kw)
VALUES
(NOW() - INTERVAL '23 hours', 0.0, 98.0, 65.0, -20.0, 45.0, 0.0, 80.0, 43.0, 123.0),
(NOW() - INTERVAL '20 hours', 0.0, 115.0, 62.0, -15.0, 30.0, 0.0, 85.0, 45.0, 130.0),
(NOW() - INTERVAL '16 hours', 45.0, 130.0, 60.0, 10.0, 10.0, 0.0, 110.0, 55.0, 165.0),
(NOW() - INTERVAL '12 hours', 280.0, 145.0, 72.0, 80.0, 0.0, 40.0, 240.0, 65.0, 305.0),
(NOW() - INTERVAL '8 hours', 380.0, 160.0, 85.0, 95.0, 0.0, 90.0, 290.0, 65.0, 355.0),
(NOW() - INTERVAL '4 hours', 345.0, 150.0, 82.0, 60.0, 0.0, 65.0, 310.0, 60.0, 370.0),
(NOW() - INTERVAL '1 hour', 320.0, 165.0, 78.0, 45.0, 0.0, 80.0, 295.0, 65.0, 360.0),
(NOW(), 320.0, 165.0, 78.0, 45.0, 0.0, 80.0, 295.0, 65.0, 360.0);

-- Seed System Notifications
INSERT INTO system_notifications (title, message, severity, category, is_read) VALUES
('High Solar Output Detected', 'Solar generation crossed 320 kW peak. Smart scheduler transitioned 4 EVs to pure green boost.', 'success', 'solar_peak', FALSE),
('Station Bay 8 Fault Logged', 'Overcurrent protection tripped on Bay 8. Technician dispatched for connector inspection.', 'danger', 'charger_fault', FALSE),
('Grid Tariff Low Window Active', 'Clean Energy Feed-in active with 0.0 kW grid import. 100% renewable self-consumption.', 'info', 'grid_alert', FALSE),
('Battery BESS-01 78% SoC', 'Energy storage units charged to optimal baseline, ready for evening peak load shaving.', 'info', 'battery_low', TRUE);
