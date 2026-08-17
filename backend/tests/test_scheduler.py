def test_smart_scheduler_plan(client):
    response = client.get('/api/schedule?target_kwh=35.0&max_power=50.0&hours=6&mode=pure_green')
    assert response.status_code == 200
    data = response.get_json()
    assert 'schedule_slots' in data
    assert 'green_energy_utilization_percent' in data
    assert 'co2_saved_kg' in data
    assert len(data['schedule_slots']) > 0
