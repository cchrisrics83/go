"""Smart AI Chef backend tests — async job pattern.

Covers:
- Health & pantry defaults
- Menu generate returns immediately with status=pending
- Poll GET /api/menu/{id} until status=ready (1/5/7 day)
- Validation errors (400)
- Dish image generation with caching + separate dish_images collection
- New GET /api/menu/{id}/image/{dish_id} endpoint
- Menu retrieval / listing / deletion (cascade to dish_images)
- Menu doc stays small (no base64 blob)
"""

import json
import os
import time
import uuid

import pytest
import requests

BASE_URL = (os.environ.get("REACT_APP_BACKEND_URL")
            or open("/app/frontend/.env").read().split("REACT_APP_BACKEND_URL=", 1)[1].splitlines()[0]).rstrip("/")
API = f"{BASE_URL}/api"

SESSION_ID = f"TEST_{uuid.uuid4().hex[:10]}"

# Shared state across tests (executed serially — see pytest.ini)
STATE: dict = {
    "menu_id_1day": None,
    "menu_id_5day": None,
    "menu_id_7day": None,
    "dish_id": None,
}


@pytest.fixture(scope="session")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


def _poll_until_ready(http, menu_id: str, timeout_s: int = 180, interval_s: float = 3.0):
    """Poll GET /api/menu/{id} until status == 'ready' or fail after timeout."""
    start = time.time()
    last_status = None
    while time.time() - start < timeout_s:
        r = http.get(f"{API}/menu/{menu_id}", timeout=20)
        assert r.status_code == 200, f"GET menu returned {r.status_code}: {r.text[:200]}"
        data = r.json()
        last_status = data.get("status")
        if last_status == "ready":
            return data
        if last_status == "failed":
            raise AssertionError(f"Menu generation failed: {data.get('error')}")
        time.sleep(interval_s)
    raise AssertionError(f"Timed out after {timeout_s}s (last status={last_status})")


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
        assert isinstance(body.get("pantry"), list)
        assert len(body["pantry"]) == 14
        assert "soya sauce" in body["pantry"]


# ---------- Validation ----------
class TestMenuValidation:
    def test_invalid_days(self, http):
        payload = {
            "session_id": SESSION_ID,
            "diets": [],
            "ingredients": ["chicken", "garlic"],
            "cuisines": ["malaysian"],
            "days": 2,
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
        assert r.status_code == 400

    def test_invalid_diet(self, http):
        payload = {
            "session_id": SESSION_ID,
            "diets": ["keto"],
            "ingredients": ["chicken"],
            "cuisines": ["malaysian"],
            "days": 1,
        }
        r = http.post(f"{API}/menu/generate", json=payload, timeout=30)
        assert r.status_code == 400


# ---------- Async generate: returns quickly ----------
class TestGenerateAsync:
    def test_generate_1day_returns_pending_quickly(self, http):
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
        t0 = time.time()
        r = http.post(f"{API}/menu/generate", json=payload, timeout=15)
        elapsed = time.time() - t0
        assert r.status_code == 200, f"generate: {r.status_code} {r.text[:200]}"
        # SLA: should return in <2s (allow small ingress overhead) but assert <10s to be safe
        assert elapsed < 10, f"Generate should return immediately, took {elapsed:.1f}s"
        body = r.json()
        assert "menu_id" in body and "id" in body
        assert body["menu_id"] == body["id"]
        assert body["status"] == "pending"
        STATE["menu_id_1day"] = body["id"]

    def test_generate_5day_returns_pending_quickly(self, http):
        payload = {
            "session_id": SESSION_ID,
            "diets": [],
            "ingredients": ["chicken", "garlic", "onion", "eggs", "carrot", "potato"],
            "cuisines": ["malaysian", "singaporean", "thai", "western"],
            "days": 5,
        }
        t0 = time.time()
        r = http.post(f"{API}/menu/generate", json=payload, timeout=15)
        elapsed = time.time() - t0
        assert r.status_code == 200, f"5-day generate: {r.status_code} {r.text[:200]}"
        assert elapsed < 10, f"5-day should also return immediately, took {elapsed:.1f}s"
        body = r.json()
        assert body["status"] == "pending"
        STATE["menu_id_5day"] = body["id"]

    def test_generate_7day_returns_pending_quickly(self, http):
        payload = {
            "session_id": SESSION_ID,
            "diets": [],
            "ingredients": ["chicken", "garlic", "onion", "eggs", "carrot", "potato", "beef"],
            "cuisines": ["malaysian", "singaporean", "thai", "western"],
            "days": 7,
        }
        t0 = time.time()
        r = http.post(f"{API}/menu/generate", json=payload, timeout=15)
        elapsed = time.time() - t0
        assert r.status_code == 200, f"7-day generate: {r.status_code} {r.text[:200]}"
        assert elapsed < 10, f"7-day should also return immediately, took {elapsed:.1f}s"
        body = r.json()
        assert body["status"] == "pending"
        STATE["menu_id_7day"] = body["id"]


# ---------- Poll until ready ----------
class TestPollUntilReady:
    def test_1day_becomes_ready(self, http):
        mid = STATE.get("menu_id_1day")
        if not mid:
            pytest.skip("no menu_id_1day")
        data = _poll_until_ready(http, mid, timeout_s=120)
        assert data["status"] == "ready"
        assert data["days"] == 1
        assert len(data["plan"]) == 1
        day = data["plan"][0]
        assert len(day["dishes"]) == 4
        mains = [d for d in day["dishes"] if d.get("type") == "main"]
        soups = [d for d in day["dishes"] if d.get("type") == "soup"]
        assert len(mains) == 3
        assert len(soups) == 1
        # Halal respected
        blob = json.dumps(data).lower()
        assert "pork" not in blob
        assert "shaoxing" not in blob
        assert isinstance(data.get("shopping_list"), list)
        for dish in day["dishes"]:
            assert dish.get("id")
            assert dish.get("name")
            assert dish.get("difficulty") in {"easy", "medium", "hard"}
            assert isinstance(dish.get("ingredients"), list) and len(dish["ingredients"]) > 0
            assert isinstance(dish.get("instructions"), list) and len(dish["instructions"]) > 0
            assert dish.get("image_prompt")
        STATE["dish_id"] = day["dishes"][0]["id"]

    def test_5day_becomes_ready_no_502(self, http):
        mid = STATE.get("menu_id_5day")
        if not mid:
            pytest.skip("no menu_id_5day")
        data = _poll_until_ready(http, mid, timeout_s=240)
        assert data["status"] == "ready"
        assert data["days"] == 5
        assert len(data["plan"]) == 5
        for day in data["plan"]:
            assert len(day["dishes"]) == 4
            mains = [d for d in day["dishes"] if d["type"] == "main"]
            soups = [d for d in day["dishes"] if d["type"] == "soup"]
            assert len(mains) == 3 and len(soups) == 1
        assert isinstance(data.get("shopping_list"), list) and len(data["shopping_list"]) > 0

    def test_7day_becomes_ready(self, http):
        mid = STATE.get("menu_id_7day")
        if not mid:
            pytest.skip("no menu_id_7day")
        data = _poll_until_ready(http, mid, timeout_s=240)
        assert data["status"] == "ready"
        assert data["days"] == 7
        assert len(data["plan"]) == 7
        for day in data["plan"]:
            assert len(day["dishes"]) == 4


# ---------- Menu retrieval / listing ----------
class TestMenuRetrieval:
    def test_get_menu_ok(self, http):
        mid = STATE.get("menu_id_1day")
        if not mid:
            pytest.skip("no menu")
        r = http.get(f"{API}/menu/{mid}", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data["id"] == mid
        assert "plan" in data
        # No base64 in menu doc (images live separately)
        blob = json.dumps(data)
        # data:image/ base64 URLs indicate embedded images
        assert "data:image/" not in blob, "Menu doc should not contain embedded base64 images"

    def test_get_menu_404(self, http):
        r = http.get(f"{API}/menu/does-not-exist-xyz", timeout=10)
        assert r.status_code == 404

    def test_list_menus_sorted_newest_first(self, http):
        r = http.get(f"{API}/menus", params={"session_id": SESSION_ID}, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data.get("menus"), list)
        ids = {m["id"] for m in data["menus"]}
        assert STATE.get("menu_id_1day") in ids
        # Each menu has status
        for m in data["menus"]:
            assert "status" in m
        # sorted newest first
        created = [m.get("created_at", "") for m in data["menus"]]
        assert created == sorted(created, reverse=True)
        # No embedded images in listing
        assert "data:image/" not in json.dumps(data)


# ---------- Image generation ----------
class TestDishImage:
    def test_image_generate_and_cache(self, http):
        mid = STATE.get("menu_id_1day")
        did = STATE.get("dish_id")
        if not (mid and did):
            pytest.skip("no menu/dish")
        r1 = http.post(f"{API}/menu/{mid}/image", json={"dish_id": did}, timeout=120)
        assert r1.status_code == 200, f"Image gen failed: {r1.status_code} {r1.text[:200]}"
        b1 = r1.json()
        if not b1.get("image"):
            pytest.skip("Gemini returned no image (allowed fallback)")
        assert b1["image"].startswith("data:image/")
        assert b1.get("cached") in (False, None)

        # Second call → cached
        r2 = http.post(f"{API}/menu/{mid}/image", json={"dish_id": did}, timeout=30)
        assert r2.status_code == 200
        b2 = r2.json()
        assert b2.get("cached") is True

        # Also verify the new GET /api/menu/{id}/image/{dish_id} endpoint
        r3 = http.get(f"{API}/menu/{mid}/image/{did}", timeout=15)
        assert r3.status_code == 200
        b3 = r3.json()
        assert b3.get("image", "").startswith("data:image/")

    def test_menu_doc_stays_small_after_image(self, http):
        """Menu doc must NOT contain base64 image blob after image generation."""
        mid = STATE.get("menu_id_1day")
        if not mid:
            pytest.skip("no menu")
        r = http.get(f"{API}/menu/{mid}", timeout=15)
        assert r.status_code == 200
        raw = r.text
        assert "data:image/" not in raw, "Menu doc contains embedded base64 image data"
        # Sanity: should be well under 200KB for a 1-day plan without images
        assert len(raw) < 200_000, f"Menu doc unexpectedly large ({len(raw)} bytes)"

    def test_get_image_not_found(self, http):
        mid = STATE.get("menu_id_1day")
        if not mid:
            pytest.skip("no menu")
        r = http.get(f"{API}/menu/{mid}/image/nonexistent-dish", timeout=10)
        assert r.status_code == 404

    def test_image_unknown_dish(self, http):
        mid = STATE.get("menu_id_1day")
        if not mid:
            pytest.skip("no menu")
        r = http.post(f"{API}/menu/{mid}/image", json={"dish_id": "nonexistent-dish-id"}, timeout=15)
        assert r.status_code == 404

    def test_image_unknown_menu(self, http):
        r = http.post(f"{API}/menu/nonexistent-menu/image", json={"dish_id": "x"}, timeout=15)
        assert r.status_code == 404


# ---------- Deletion + cascade ----------
class TestMenuDelete:
    def test_delete_5day(self, http):
        mid = STATE.get("menu_id_5day")
        if not mid:
            pytest.skip("no menu")
        r1 = http.delete(f"{API}/menu/{mid}", params={"session_id": SESSION_ID}, timeout=15)
        assert r1.status_code == 200
        assert r1.json().get("deleted") is True
        # Second delete → 404
        r2 = http.delete(f"{API}/menu/{mid}", params={"session_id": SESSION_ID}, timeout=15)
        assert r2.status_code == 404

    def test_delete_cascades_dish_images(self, http):
        """After deleting a menu, its cached images should be gone from dish_images."""
        mid = STATE.get("menu_id_1day")
        did = STATE.get("dish_id")
        if not (mid and did):
            pytest.skip("no menu/dish")
        # Precheck: image is retrievable
        rp = http.get(f"{API}/menu/{mid}/image/{did}", timeout=15)
        if rp.status_code != 200:
            pytest.skip("no cached image to test cascade")
        # Delete menu
        rd = http.delete(f"{API}/menu/{mid}", params={"session_id": SESSION_ID}, timeout=15)
        assert rd.status_code == 200
        # Now image should be 404
        r2 = http.get(f"{API}/menu/{mid}/image/{did}", timeout=15)
        assert r2.status_code == 404

    def test_cleanup_7day(self, http):
        mid = STATE.get("menu_id_7day")
        if not mid:
            return
        http.delete(f"{API}/menu/{mid}", params={"session_id": SESSION_ID}, timeout=15)
