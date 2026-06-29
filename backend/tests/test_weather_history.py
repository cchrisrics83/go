"""Tests for weather API and related features - iteration 3"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestWeatherAPI:
    """Weather endpoint tests"""

    def test_weather_returns_200(self):
        resp = requests.get(f"{BASE_URL}/api/weather", timeout=15)
        assert resp.status_code == 200

    def test_weather_response_structure(self):
        resp = requests.get(f"{BASE_URL}/api/weather", timeout=15)
        data = resp.json()
        assert "weather" in data
        assert "description" in data
        assert "area" in data

    def test_weather_value_is_valid(self):
        resp = requests.get(f"{BASE_URL}/api/weather", timeout=15)
        data = resp.json()
        assert data["weather"] in ["sunny", "cloudy", "rainy"], f"Unexpected weather value: {data['weather']}"

    def test_weather_description_is_string(self):
        resp = requests.get(f"{BASE_URL}/api/weather", timeout=15)
        data = resp.json()
        assert isinstance(data["description"], str)
        assert len(data["description"]) > 0

    def test_weather_area_is_string(self):
        resp = requests.get(f"{BASE_URL}/api/weather", timeout=15)
        data = resp.json()
        assert isinstance(data["area"], str)
        assert len(data["area"]) > 0


class TestWeatherMapping:
    """Test map_forecast_to_weather logic via the API or directly"""

    def test_thundery_maps_to_rainy(self):
        # We can't call internal function directly, but we can verify the logic
        # by checking possible values returned
        resp = requests.get(f"{BASE_URL}/api/weather", timeout=15)
        assert resp.status_code == 200
        data = resp.json()
        # If description contains thunder/rain/shower it should be rainy
        desc = data["description"].lower()
        if any(k in desc for k in ["rain", "shower", "thunder", "drizzle", "storm"]):
            assert data["weather"] == "rainy", f"Expected rainy for '{data['description']}' but got '{data['weather']}'"
        elif any(k in desc for k in ["fair", "sunny", "hot", "warm"]):
            assert data["weather"] == "sunny", f"Expected sunny for '{data['description']}' but got '{data['weather']}'"
        else:
            assert data["weather"] == "cloudy"


class TestOtherEndpoints:
    """Verify existing endpoints still work"""

    def test_root(self):
        resp = requests.get(f"{BASE_URL}/api/", timeout=10)
        assert resp.status_code == 200

    def test_places_endpoint(self):
        resp = requests.get(f"{BASE_URL}/api/places", timeout=10)
        assert resp.status_code == 200
        data = resp.json()
        assert "custom_places" in data
        assert isinstance(data["custom_places"], list)
