def test_get_stations(client):
    response = client.get('/api/stations')
    assert response.status_code == 200
    data = response.get_json()
    assert isinstance(data, list)
    assert len(data) >= 1
    assert 'station' in data[0] or 'station_code' in data[0]
    assert 'status' in data[0]

def test_create_station(client):
    new_station = {
        'station_code': 'EV-TEST-99',
        'name': 'Test Supercharge Port',
        'power_rating_kw': 120.0,
        'connector_type': 'CCS2',
        'location': 'Test Bay 1'
    }
    response = client.post('/api/stations', json=new_station)
    assert response.status_code in [200, 201, 210]
    data = response.get_json()
    assert data['station_code'] == 'EV-TEST-99'
