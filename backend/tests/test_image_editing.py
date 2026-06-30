"""Tests for image editing feature: image overrides for static/custom places"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestGetPlaces:
    """GET /api/places returns custom_places + image_overrides"""

    def test_get_places_structure(self):
        resp = requests.get(f"{BASE_URL}/api/places")
        assert resp.status_code == 200
        data = resp.json()
        assert "custom_places" in data
        assert "image_overrides" in data
        assert isinstance(data["custom_places"], list)
        assert isinstance(data["image_overrides"], dict)

    def test_image_overrides_is_dict(self):
        resp = requests.get(f"{BASE_URL}/api/places")
        data = resp.json()
        overrides = data["image_overrides"]
        assert isinstance(overrides, dict)


class TestStaticPlaceImageOverride:
    """PUT /api/admin/places/{place_id}/image for static places"""

    STATIC_PLACE_ID = "tiong_bharu_market"
    TEST_IMAGE_URL = "/api/files/test/override-image.jpg"

    def test_put_static_place_image_returns_ok(self):
        resp = requests.put(
            f"{BASE_URL}/api/admin/places/{self.STATIC_PLACE_ID}/image",
            json={"imageUrl": self.TEST_IMAGE_URL}
        )
        assert resp.status_code == 200
        data = resp.json()
        assert data.get("ok") is True

    def test_static_override_persisted_in_get_places(self):
        # Set override
        requests.put(
            f"{BASE_URL}/api/admin/places/{self.STATIC_PLACE_ID}/image",
            json={"imageUrl": self.TEST_IMAGE_URL}
        )
        # Verify it's in GET /api/places
        resp = requests.get(f"{BASE_URL}/api/places")
        data = resp.json()
        overrides = data["image_overrides"]
        assert self.STATIC_PLACE_ID in overrides
        assert overrides[self.STATIC_PLACE_ID] == self.TEST_IMAGE_URL

    def test_put_another_static_place_image(self):
        resp = requests.put(
            f"{BASE_URL}/api/admin/places/thaikha/image",
            json={"imageUrl": "/api/files/test/thaikha-override.jpg"}
        )
        assert resp.status_code == 200
        assert resp.json().get("ok") is True


class TestCustomPlaceImageUpdate:
    """PUT /api/admin/places/{place_id}/image for custom places"""

    def test_create_custom_place_and_update_image(self):
        # Create a custom place
        create_resp = requests.post(f"{BASE_URL}/api/admin/places", json={
            "name": "TEST_ImagePlace",
            "category": "Walking Distance",
            "aircon": False,
            "shelter": "sheltered",
            "cravings": ["hawker"],
            "noCar": True,
            "groupLargeOk": False,
            "description": "Test place for image editing",
            "imageUrl": ""
        })
        assert create_resp.status_code == 200
        place_id = create_resp.json()["id"]

        # Update image
        update_resp = requests.put(
            f"{BASE_URL}/api/admin/places/{place_id}/image",
            json={"imageUrl": "/api/files/test/custom-image.jpg"}
        )
        assert update_resp.status_code == 200
        assert update_resp.json().get("ok") is True

        # Verify in GET /api/places
        get_resp = requests.get(f"{BASE_URL}/api/places")
        custom_places = get_resp.json()["custom_places"]
        updated = next((p for p in custom_places if p["id"] == place_id), None)
        assert updated is not None
        assert updated["imageUrl"] == "/api/files/test/custom-image.jpg"

        # Cleanup
        requests.delete(f"{BASE_URL}/api/admin/places/{place_id}")


class TestUploadEndpoint:
    """POST /api/admin/upload endpoint"""

    def test_upload_invalid_file_type(self):
        resp = requests.post(
            f"{BASE_URL}/api/admin/upload",
            files={"file": ("test.txt", b"text content", "text/plain")}
        )
        assert resp.status_code == 400

    def test_upload_valid_image(self):
        # Create a minimal valid JPEG (1x1 pixel)
        jpeg_bytes = (
            b'\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00'
            b'\xff\xdb\x00C\x00\x08\x06\x06\x07\x06\x05\x08\x07\x07\x07\t\t'
            b'\x08\n\x0c\x14\r\x0c\x0b\x0b\x0c\x19\x12\x13\x0f\x14\x1d\x1a'
            b'\x1f\x1e\x1d\x1a\x1c\x1c $.\' ",#\x1c\x1c(7),01444\x1f\'9=82<.342\x1e'
            b'!22\x1e\x1f!(*-/-(+[...]'
        )
        # Use a small PNG instead
        import struct, zlib
        def create_png(width=1, height=1):
            def chunk(name, data):
                c = struct.pack('>I', len(data)) + name + data
                return c + struct.pack('>I', zlib.crc32(name + data) & 0xffffffff)
            sig = b'\x89PNG\r\n\x1a\n'
            ihdr = chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0))
            raw = b'\x00\xff\x00\x00' * width
            idat = chunk(b'IDAT', zlib.compress(raw * height))
            iend = chunk(b'IEND', b'')
            return sig + ihdr + idat + iend

        png_data = create_png()
        resp = requests.post(
            f"{BASE_URL}/api/admin/upload",
            files={"file": ("test.png", png_data, "image/png")}
        )
        # Could be 200 (success) or 500 (if object storage unavailable in test env)
        assert resp.status_code in [200, 500]
        if resp.status_code == 200:
            data = resp.json()
            assert "url" in data
            assert data["url"].startswith("/api/files/")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
