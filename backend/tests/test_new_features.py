"""Tests for Team Vote, Admin Panel, and Custom Places features"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestCustomPlaces:
    """Admin Panel / Custom Places CRUD"""

    def test_get_places(self):
        r = requests.get(f"{BASE_URL}/api/places")
        assert r.status_code == 200
        data = r.json()
        assert "custom_places" in data
        assert isinstance(data["custom_places"], list)

    def test_create_place(self):
        payload = {
            "name": "TEST_Noodle House",
            "category": "Carpark (No Shelter)",
            "aircon": False,
            "shelter": "none",
            "cravings": ["chinese"],
            "noCar": False,
            "groupLargeOk": False,
            "description": "Test place for testing",
            "imageUrl": ""
        }
        r = requests.post(f"{BASE_URL}/api/admin/places", json=payload)
        assert r.status_code == 200
        data = r.json()
        assert data["name"] == "TEST_Noodle House"
        assert "id" in data
        return data["id"]

    def test_create_and_retrieve_place(self):
        payload = {
            "name": "TEST_Retrieve Place",
            "category": "Walking Distance",
            "aircon": True,
            "shelter": "sheltered",
            "cravings": ["aircon"],
            "noCar": True,
            "groupLargeOk": False,
            "description": "Test retrieve",
            "imageUrl": ""
        }
        create = requests.post(f"{BASE_URL}/api/admin/places", json=payload)
        assert create.status_code == 200
        place_id = create.json()["id"]

        get = requests.get(f"{BASE_URL}/api/places")
        assert get.status_code == 200
        ids = [p["id"] for p in get.json()["custom_places"]]
        assert place_id in ids

    def test_update_place(self):
        # Create first
        payload = {
            "name": "TEST_Update Me",
            "category": "Walking Distance",
            "aircon": False,
            "shelter": "none",
            "cravings": ["hawker"],
            "noCar": False,
            "groupLargeOk": False,
            "description": "Original",
            "imageUrl": ""
        }
        create = requests.post(f"{BASE_URL}/api/admin/places", json=payload)
        place_id = create.json()["id"]

        updated_payload = {**payload, "name": "TEST_Updated Name", "description": "Updated desc"}
        r = requests.put(f"{BASE_URL}/api/admin/places/{place_id}", json=updated_payload)
        assert r.status_code == 200
        assert r.json()["name"] == "TEST_Updated Name"

    def test_delete_place(self):
        payload = {
            "name": "TEST_Delete Me",
            "category": "Walking Distance",
            "aircon": False,
            "shelter": "none",
            "cravings": ["hawker"],
            "noCar": False,
            "groupLargeOk": False,
            "description": "To be deleted",
            "imageUrl": ""
        }
        create = requests.post(f"{BASE_URL}/api/admin/places", json=payload)
        place_id = create.json()["id"]

        delete = requests.delete(f"{BASE_URL}/api/admin/places/{place_id}")
        assert delete.status_code == 200

        # Verify gone
        get = requests.get(f"{BASE_URL}/api/places")
        ids = [p["id"] for p in get.json()["custom_places"]]
        assert place_id not in ids

    def test_delete_nonexistent_place(self):
        r = requests.delete(f"{BASE_URL}/api/admin/places/nonexistent-id")
        assert r.status_code == 404


class TestVote:
    """Vote session creation and casting"""

    def _create_vote(self):
        options = [
            {"id": "teochew_mui", "name": "Teochew Mui", "category": "Carpark (No Shelter)", "aircon": False},
            {"id": "quan_ji", "name": "Quan Ji", "category": "Carpark (No Shelter)", "aircon": False}
        ]
        r = requests.post(f"{BASE_URL}/api/vote/create", json={"options": options, "filters": {"weather": "sunny", "craving": "any"}})
        return r

    def test_create_vote(self):
        r = self._create_vote()
        assert r.status_code == 200
        data = r.json()
        assert "vote_id" in data
        assert data["status"] == "active"
        assert len(data["options"]) == 2
        assert "expires_at" in data

    def test_create_vote_wrong_options_count(self):
        options = [{"id": "teochew_mui", "name": "Teochew Mui"}]
        r = requests.post(f"{BASE_URL}/api/vote/create", json={"options": options, "filters": {}})
        assert r.status_code == 400

    def test_get_vote(self):
        create = self._create_vote()
        vote_id = create.json()["vote_id"]
        r = requests.get(f"{BASE_URL}/api/vote/{vote_id}")
        assert r.status_code == 200
        assert r.json()["vote_id"] == vote_id

    def test_get_nonexistent_vote(self):
        r = requests.get(f"{BASE_URL}/api/vote/nonexistent-vote-id")
        assert r.status_code == 404

    def test_cast_vote(self):
        create = self._create_vote()
        vote_id = create.json()["vote_id"]
        r = requests.post(f"{BASE_URL}/api/vote/{vote_id}/cast", json={"option_index": 0})
        assert r.status_code == 200
        data = r.json()
        assert data["options"][0]["votes"] == 1
        assert data["options"][1]["votes"] == 0

    def test_cast_vote_invalid_index(self):
        create = self._create_vote()
        vote_id = create.json()["vote_id"]
        r = requests.post(f"{BASE_URL}/api/vote/{vote_id}/cast", json={"option_index": 5})
        assert r.status_code == 400
