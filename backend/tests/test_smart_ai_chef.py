"""Smart AI Chef backend tests.

Covers:
- Health & pantry defaults
- Menu generation (happy paths & validation errors)
- Dish image generation (Gemini) with caching
- Menu retrieval / listing / deletion
"""

import os
import time
import uuid

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://asian-dinner-ai.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

SESSION_ID = f"TEST_{uuid.uuid4().hex[:10]}"


@pytest.fixture(scope="session")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# Shared state across tests
STATE = {"menu_id_1day": None, "menu_id_5day": None, "dish_id": None}


# ---------- Health & pantry ----------
class TestHealth:
    def test_health(self, http):
        r = http.get(f"{API}/health", timeout=10)
        assert r.status_code == 200
        body = r.json()
        assert body.get("ok") is True

    def test_pantry_defaults(self, http):
        r = http.get(f"{API}/pantry-defaults", timeout=10)
        assert r.status_code == 200
        body = r.json()
        assert "pantry" in body
        assert isinstance(body["pantry"], list)
        assert len(body["pantry"]) == 14
        # Sanity check on a few known items
        assert "soya sauce" in body["pantry"]
        assert "sesame oil" in body["pantry"]


# ---------- Menu generation validation ----------
class TestMenuValidation:
    def test_invalid_days(self, http):
        payload = {
            "session_id": SESSION_ID,
            "diets": [],
            "ingredients": ["chicken", "garlic"],
            "cuisines": ["malaysian"],
            "days": 3,
        }
        r = http.post(f"{API}/menu/generate", json=payload, timeout=30)
        assert r.status_code == 400, f"Expected 400, got {r.status_code}: {r.text}"

    def test_empty_ingredients(self, http):
        payload = {
            "session_id": SESSION_ID,
            "diets": [],
            "ingredients": [],
            "cuisines": ["malaysian"],
            "days": 1,
        }
        r = http.post(f"{API}/menu/generate", json=payload, timeout=30)
        assert r.status_code == 400, f"Expected 400, got {r.status_code}: {r.text}"

    def test_invalid_diet(self, http):
        payload = {
            "session_id": SESSION_ID,
            "diets": ["keto"],
            "ingredients": ["chicken", "garlic"],
            "cuisines": ["malaysian"],
            "days": 1,
        }
        r = http.post(f"{API}/menu/generate", json=payload, timeout=30)
        assert r.status_code == 400, f"Expected 400, got {r.status_code}: {r.text}"


# ---------- Menu generation happy path (1 day) ----------
class TestMenuGenerate1Day:
    def test_generate_1_day_halal(self, http):
        payload = {
            "session_id": SESSION_ID,
            "diets": ["halal"],
            "ingredients": [
                "chicken", "garlic", "onion", "eggs", "rice",
                "ginger", "tomato", "spring onion", "chili padi",
            ],
            "cuisines": ["malaysian", "thai"],
            "days": 1,
        }
        r = http.post(f"{API}/menu/generate", json=payload, timeout=120)
        assert r.status_code == 200, f"Menu generate failed: {r.status_code} {r.text[:400]}"
        data = r.json()
        # Basic shape
        assert "id" in data and isinstance(data["id"], str)
        assert data["days"] == 1
        assert data["session_id"] == SESSION_ID
        assert "plan" in data and isinstance(data["plan"], list)
        assert len(data["plan"]) == 1, f"Expected 1 day, got {len(data['plan'])}"

        day = data["plan"][0]
        assert "dishes" in day and len(day["dishes"]) == 4, f"Expected 4 dishes, got {len(day.get('dishes', []))}"

        mains = [d for d in day["dishes"] if d.get("type") == "main"]
        soups = [d for d in day["dishes"] if d.get("type") == "soup"]
        assert len(mains) == 3, f"Expected 3 mains, got {len(mains)}"
        assert len(soups) == 1, f"Expected 1 soup, got {len(soups)}"

        for dish in day["dishes"]:
            assert dish.get("id"), "Dish missing id"
            assert dish.get("name"), "Dish missing name"
            assert dish.get("difficulty") in {"easy", "medium", "hard"}, f"Bad difficulty: {dish.get('difficulty')}"
            assert isinstance(dish.get("prep_minutes"), int)
            assert isinstance(dish.get("cook_minutes"), int)
            assert isinstance(dish.get("ingredients"), list) and len(dish["ingredients"]) > 0
            for ing in dish["ingredients"]:
                assert "name" in ing
                assert "quantity" in ing
                assert "unit" in ing
                assert "have" in ing
            assert isinstance(dish.get("instructions"), list) and len(dish["instructions"]) > 0
            assert dish.get("image_prompt"), "Missing image_prompt"

        # Halal must be respected
        blob_text = str(data).lower()
        assert "pork" not in blob_text, "Halal menu contained 'pork'"
        assert "shaoxing" not in blob_text, "Halal menu contained 'shaoxing'"
        assert "bacon" not in blob_text, "Halal menu contained 'bacon'"

        # Shopping list — only have=false items
        assert "shopping_list" in data
        assert isinstance(data["shopping_list"], list)

        STATE["menu_id_1day"] = data["id"]
        # Grab a dish_id for image tests
        STATE["dish_id"] = day["dishes"][0]["id"]


# ---------- Menu generation 5 days ----------
class TestMenuGenerate5Day:
    def test_generate_5_days(self, http):
        payload = {
            "session_id": SESSION_ID,
            "diets": [],
            "ingredients": ["chicken", "garlic", "onion", "eggs", "carrot", "potato"],
            "cuisines": ["malaysian", "singaporean", "thai", "western"],
            "days": 5,
        }
        r = http.post(f"{API}/menu/generate", json=payload, timeout=180)
        assert r.status_code == 200, f"5-day menu failed: {r.status_code} {r.text[:400]}"
        data = r.json()
        assert data["days"] == 5
        assert len(data["plan"]) == 5, f"Expected 5 days, got {len(data['plan'])}"
        for day in data["plan"]:
            assert len(day["dishes"]) == 4, f"Day {day.get('day')} has {len(day['dishes'])} dishes"
            mains = [d for d in day["dishes"] if d["type"] == "main"]
            soups = [d for d in day["dishes"] if d["type"] == "soup"]
            assert len(mains) == 3 and len(soups) == 1
        STATE["menu_id_5day"] = data["id"]


# ---------- Menu retrieval & listing ----------
class TestMenuRetrieval:
    def test_get_menu(self, http):
        mid = STATE["menu_id_1day"]
        if not mid:
            pytest.skip("no menu id from prior test")
        r = http.get(f"{API}/menu/{mid}", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data["id"] == mid
        assert "plan" in data

    def test_get_menu_404(self, http):
        r = http.get(f"{API}/menu/does-not-exist-xyz", timeout=10)
        assert r.status_code == 404

    def test_list_menus(self, http):
        r = http.get(f"{API}/menus", params={"session_id": SESSION_ID}, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert "menus" in data
        assert isinstance(data["menus"], list)
        # At least our 2 generated menus
        ids = {m["id"] for m in data["menus"]}
        assert STATE["menu_id_1day"] in ids
        # image should be stripped in listing
        for m in data["menus"]:
            for day in m.get("plan", []):
                for d in day.get("dishes", []):
                    # Either no image key, or None (has_image flag optional)
                    assert d.get("image") in (None, "", False) or d.get("image") is None


# ---------- Image generation ----------
class TestDishImage:
    def test_image_generate_and_cache(self, http):
        mid = STATE["menu_id_1day"]
        did = STATE["dish_id"]
        if not (mid and did):
            pytest.skip("no menu/dish")
        r1 = http.post(f"{API}/menu/{mid}/image", json={"dish_id": did}, timeout=90)
        assert r1.status_code == 200, f"Image gen failed: {r1.status_code} {r1.text[:200]}"
        body1 = r1.json()
        # Might return None if Gemini failed, but shouldn't error
        if body1.get("image"):
            assert body1["image"].startswith("data:image/")
            # cached=False on first call
            assert body1.get("cached") in (False, None)
            # Second call: should be cached
            r2 = http.post(f"{API}/menu/{mid}/image", json={"dish_id": did}, timeout=30)
            assert r2.status_code == 200
            body2 = r2.json()
            assert body2.get("cached") is True, f"Second call not cached: {body2}"
        else:
            pytest.skip("Gemini returned no image (allowed fallback)")

    def test_image_unknown_dish(self, http):
        mid = STATE["menu_id_1day"]
        if not mid:
            pytest.skip("no menu")
        r = http.post(f"{API}/menu/{mid}/image", json={"dish_id": "nonexistent-dish-id"}, timeout=15)
        assert r.status_code == 404

    def test_image_unknown_menu(self, http):
        r = http.post(f"{API}/menu/nonexistent-menu/image", json={"dish_id": "x"}, timeout=15)
        assert r.status_code == 404


# ---------- Deletion ----------
class TestMenuDelete:
    def test_delete_menu(self, http):
        mid = STATE["menu_id_5day"]
        if not mid:
            pytest.skip("no menu")
        r1 = http.delete(f"{API}/menu/{mid}", params={"session_id": SESSION_ID}, timeout=15)
        assert r1.status_code == 200
        assert r1.json().get("deleted") is True

        # Second delete → 404
        r2 = http.delete(f"{API}/menu/{mid}", params={"session_id": SESSION_ID}, timeout=15)
        assert r2.status_code == 404

    def test_cleanup_1day(self, http):
        mid = STATE["menu_id_1day"]
        if not mid:
            return
        http.delete(f"{API}/menu/{mid}", params={"session_id": SESSION_ID}, timeout=15)
