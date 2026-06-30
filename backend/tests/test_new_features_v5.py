"""Tests for iteration 5: weather refresh, admin JWT auth, browse places, large group filter"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestAdminAuth:
    """Admin JWT authentication tests"""

    def test_auth_wrong_password_returns_401(self):
        resp = requests.post(f"{BASE_URL}/api/admin/auth", json={"password": "wrongpass"})
        assert resp.status_code == 401, f"Expected 401, got {resp.status_code}"
        print("PASS: wrong password returns 401")

    def test_auth_correct_password_returns_token(self):
        resp = requests.post(f"{BASE_URL}/api/admin/auth", json={"password": "maKan987"})
        assert resp.status_code == 200, f"Expected 200, got {resp.status_code}: {resp.text}"
        data = resp.json()
        assert "token" in data and len(data["token"]) > 10
        print("PASS: correct password returns JWT token")

    def test_admin_places_without_token_returns_401(self):
        resp = requests.post(f"{BASE_URL}/api/admin/places", json={
            "name": "TEST_Place",
            "category": "Hawker",
            "aircon": False,
            "shelter": "outdoor",
            "cravings": ["rice"],
            "noCar": False,
            "groupLargeOk": False,
            "description": "test",
            "imageUrl": ""
        })
        assert resp.status_code == 401, f"Expected 401, got {resp.status_code}"
        print("PASS: POST /api/admin/places without token returns 401")

    def test_admin_places_with_valid_token(self):
        # Get token first
        auth_resp = requests.post(f"{BASE_URL}/api/admin/auth", json={"password": "maKan987"})
        token = auth_resp.json()["token"]

        resp = requests.post(
            f"{BASE_URL}/api/admin/places",
            json={
                "name": "TEST_LargeGroupPlace",
                "category": "Hawker",
                "aircon": False,
                "shelter": "outdoor",
                "cravings": ["rice"],
                "noCar": False,
                "groupLargeOk": True,
                "description": "test large group",
                "imageUrl": ""
            },
            headers={"Authorization": f"Bearer {token}"}
        )
        assert resp.status_code == 200, f"Expected 200, got {resp.status_code}: {resp.text}"
        data = resp.json()
        assert "id" in data
        print(f"PASS: admin places created with token, id={data['id']}")
        # Cleanup
        place_id = data["id"]
        requests.delete(f"{BASE_URL}/api/admin/places/{place_id}", headers={"Authorization": f"Bearer {token}"})


class TestWeather:
    """Weather endpoint test"""

    def test_weather_endpoint_returns_data(self):
        resp = requests.get(f"{BASE_URL}/api/weather")
        assert resp.status_code == 200, f"Expected 200, got {resp.status_code}"
        data = resp.json()
        assert "weather" in data
        assert data["weather"] in ["sunny", "rainy", "cloudy"]
        print(f"PASS: weather returns {data['weather']}")


class TestPlaces:
    """Places endpoint test"""

    def test_get_places_returns_list(self):
        resp = requests.get(f"{BASE_URL}/api/places")
        assert resp.status_code == 200
        data = resp.json()
        assert "custom_places" in data or isinstance(data, list)
        places = data if isinstance(data, list) else data.get("custom_places", [])
        print(f"PASS: /api/places returns {len(places)} custom places")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
