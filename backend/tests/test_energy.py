def test_current_energy(client):
    response = client.get('/api/energy/current')
    assert response.status_code == 200
    data = response.get_json()
    assert 'solar_generation' in data
    assert 'wind_generation' in data
    assert 'battery_level' in data
    assert 'total_consumption' in data

def test_energy_history(client):
    response = client.get('/api/energy/history?hours=12')
    assert response.status_code == 200
    data = response.get_json()
    assert isinstance(data, list)
    assert len(data) > 0

def test_solar_info(client):
    response = client.get('/api/energy/solar')
    assert response.status_code == 200
    data = response.get_json()
    assert 'current_generation_kw' in data
    assert 'efficiency_percent' in data
