"""Backend tests for Makan Makan API"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestRoot:
    def test_api_root(self):
        resp = requests.get(f"{BASE_URL}/api/")
        assert resp.status_code == 200
        data = resp.json()
        assert "message" in data


class TestAIRecommend:
    def test_ai_recommend_returns_stream(self):
        payload = {
            "weather": "sunny",
            "craving": "aircon",
            "has_car": True,
            "group_size": "small",
            "place_name": "Purple Thai Food",
            "place_description": "Authentic Thai cuisine in cool aircon comfort.",
            "place_category": "Carpark Sheltered (Aircon)"
        }
        resp = requests.post(f"{BASE_URL}/api/ai-recommend", json=payload, stream=True, timeout=30)
        assert resp.status_code == 200
        assert 'text/event-stream' in resp.headers.get('content-type', '')
        # Read some content
        content = ''
        for chunk in resp.iter_content(chunk_size=512):
            content += chunk.decode('utf-8')
            if '[DONE]' in content or len(content) > 500:
                break
        assert 'data:' in content

    def test_ai_recommend_missing_field(self):
        payload = {"weather": "sunny"}  # Missing required fields
        resp = requests.post(f"{BASE_URL}/api/ai-recommend", json=payload, timeout=10)
        assert resp.status_code == 422


class TestShare:
    def test_create_share_and_retrieve(self):
        share_payload = {
            "winner": {
                "id": "purple_thai",
                "name": "Purple Thai Food",
                "category": "Carpark Sheltered (Aircon)",
                "description": "Authentic Thai cuisine",
                "imageKey": "thai"
            },
            "filters": {
                "weather": "sunny",
                "craving": "aircon",
                "hasCar": True,
                "groupSize": "small"
            },
            "ai_text": "Great choice lah! Enjoy your Thai food!"
        }
        create_resp = requests.post(f"{BASE_URL}/api/share", json=share_payload, timeout=10)
        assert create_resp.status_code == 200
        data = create_resp.json()
        assert "share_id" in data
        share_id = data["share_id"]
        assert isinstance(share_id, str) and len(share_id) > 0

        # Retrieve the shared result
        get_resp = requests.get(f"{BASE_URL}/api/result/{share_id}", timeout=10)
        assert get_resp.status_code == 200
        result = get_resp.json()
        assert result["share_id"] == share_id
        assert result["winner"]["name"] == "Purple Thai Food"
        assert result["ai_text"] == "Great choice lah! Enjoy your Thai food!"
        assert "_id" not in result  # MongoDB _id should be excluded

    def test_get_nonexistent_share(self):
        resp = requests.get(f"{BASE_URL}/api/result/nonexistent999", timeout=10)
        assert resp.status_code == 404
