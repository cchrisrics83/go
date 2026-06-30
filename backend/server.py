from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Response, Header, Depends
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import random
import requests as http_requests
import jwt as pyjwt
from pathlib import Path
from pydantic import BaseModel
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')

# ---- Object Storage ----
STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
APP_NAME = "makanmakan"
_storage_key = None

def init_storage():
    global _storage_key
    if _storage_key:
        return _storage_key
    resp = http_requests.post(
        f"{STORAGE_URL}/init",
        json={"emergent_key": os.environ.get("EMERGENT_LLM_KEY")},
        timeout=30,
    )
    resp.raise_for_status()
    _storage_key = resp.json()["storage_key"]
    return _storage_key

def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    resp = http_requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120,
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str):
    key = init_storage()
    resp = http_requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key}, timeout=60,
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")


@app.on_event("startup")
async def startup_event():
    try:
        init_storage()
        logger.info("Object storage initialized")
    except Exception as e:
        logger.warning(f"Object storage init failed at startup: {e}")


# ---- Admin Auth ----
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'maKan987')
JWT_SECRET = os.environ.get('JWT_SECRET', 'makan-makan-jwt-secret-2026')
JWT_ALGORITHM = "HS256"

class AdminAuthRequest(BaseModel):
    password: str

async def verify_admin(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authorized")
    token = authorization.split(" ")[1]
    try:
        pyjwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except pyjwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired. Please log in again.")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

@api_router.post("/admin/auth")
async def admin_login(request: AdminAuthRequest):
    if request.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Incorrect password")
    payload = {"sub": "admin", "exp": datetime.now(timezone.utc) + timedelta(hours=24)}
    token = pyjwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return {"token": token}


# ---- Models ----
class AIRecommendRequest(BaseModel):
    weather: str
    craving: str
    has_car: bool
    group_size: str
    place_name: str
    place_description: str
    place_category: str

class ShareRequest(BaseModel):
    winner: dict
    filters: dict
    ai_text: str

class PlaceCreate(BaseModel):
    name: str
    category: str
    aircon: bool
    shelter: str
    cravings: List[str]
    noCar: bool
    groupLargeOk: bool
    description: str
    imageUrl: Optional[str] = ""

class ImageUpdateRequest(BaseModel):
    imageUrl: str

class VoteCreateRequest(BaseModel):
    options: List[dict]
    filters: dict

class VoteCastRequest(BaseModel):
    option_index: int


# ---- Singapore Weather ----

def map_forecast_to_weather(forecast: str) -> str:
    if not forecast:
        return "cloudy"
    f = forecast.lower()
    if any(k in f for k in ["rain", "shower", "thunder", "drizzle", "storm"]):
        return "rainy"
    if any(k in f for k in ["fair", "sunny", "hot", "warm"]):
        return "sunny"
    return "cloudy"


@api_router.get("/weather")
async def get_weather():
    try:
        resp = http_requests.get(
            "https://api-open.data.gov.sg/v2/real-time/api/two-hr-forecast",
            timeout=8,
        )
        data = resp.json()
        forecasts = data["data"]["items"][0]["forecasts"]
        target_areas = ["Queenstown", "Bukit Merah"]
        forecast_str, matched_area = None, "Singapore"
        for area_name in target_areas:
            for f in forecasts:
                if f["area"] == area_name:
                    forecast_str = f["forecast"]
                    matched_area = area_name
                    break
            if forecast_str:
                break
        if not forecast_str and forecasts:
            forecast_str = forecasts[0]["forecast"]
            matched_area = forecasts[0]["area"]
        weather = map_forecast_to_weather(forecast_str)
        return {"weather": weather, "description": forecast_str or "Unknown", "area": matched_area}
    except Exception as e:
        logger.error(f"Weather API error: {e}")
        return {"weather": "cloudy", "description": "Unable to detect", "area": "Singapore"}




# ---- Original Endpoints ----


@api_router.get("/")
async def root():
    return {"message": "Makan Makan API is running!"}


@api_router.post("/ai-recommend")
async def ai_recommend(request: AIRecommendRequest):
    async def generate():
        try:
            api_key = os.environ.get('EMERGENT_LLM_KEY')
            chat = LlmChat(
                api_key=api_key,
                session_id=str(uuid.uuid4()),
                system_message=(
                    "You are MakanBot, an enthusiastic Singaporean food recommendation assistant. "
                    "You are fun, energetic, and occasionally use Singlish phrases like 'lah', 'leh', 'shiok', 'walao', 'can'. "
                    "Keep responses to 2-3 sentences maximum. Be exciting and make people hungry!"
                )
            ).with_model("openai", "gpt-5.4")

            group_label = {'small': '1-3 pax', 'medium': '4-6 pax', 'large': 'more than 6 pax'}.get(request.group_size, request.group_size)
            transport = 'by car' if request.has_car else 'walking'

            prompt = (
                f"The office team is going for lunch! Details:\n"
                f"- Going to: {request.place_name} ({request.place_category})\n"
                f"- Weather: {request.weather}\n"
                f"- Craving: {request.craving}\n"
                f"- Getting there: {transport}\n"
                f"- Group size: {group_label}\n"
                f"- About this place: {request.place_description}\n\n"
                f"Give a short, fun, enthusiastic recommendation in 2-3 sentences to hype the team up!"
            )

            async for event in chat.stream_message(UserMessage(text=prompt)):
                if isinstance(event, TextDelta):
                    content = event.content.replace('\n', ' ')
                    yield f"data: {content}\n\n"
                elif isinstance(event, StreamDone):
                    yield "data: [DONE]\n\n"
                    break
        except Exception as e:
            logger.error(f"AI recommend error: {e}")
            yield f"data: {request.place_name} is the winner lah! Go and enjoy your lunch!\n\n"
            yield "data: [DONE]\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    )


@api_router.post("/share")
async def create_share(request: ShareRequest):
    share_id = str(uuid.uuid4())[:8]
    doc = {"share_id": share_id, "winner": request.winner, "filters": request.filters,
           "ai_text": request.ai_text, "created_at": datetime.now(timezone.utc).isoformat()}
    await db.shared_results.insert_one(doc)
    return {"share_id": share_id}


@api_router.get("/result/{share_id}")
async def get_result(share_id: str):
    doc = await db.shared_results.find_one({"share_id": share_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Shared result not found")
    return doc


# ---- Custom Places Endpoints ----

@api_router.get("/places")
async def get_custom_places():
    places = await db.custom_places.find({}, {"_id": 0}).to_list(1000)
    overrides_docs = await db.image_overrides.find({}, {"_id": 0}).to_list(1000)
    image_overrides = {doc["place_id"]: doc["imageUrl"] for doc in overrides_docs}
    return {"custom_places": places, "image_overrides": image_overrides}


@api_router.post("/admin/places", dependencies=[Depends(verify_admin)])
async def create_place(place: PlaceCreate):
    place_id = str(uuid.uuid4())[:8]
    doc = {"id": place_id, **place.model_dump(), "imageKey": "custom",
           "created_at": datetime.now(timezone.utc).isoformat()}
    await db.custom_places.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}


@api_router.put("/admin/places/{place_id}", dependencies=[Depends(verify_admin)])
async def update_place(place_id: str, place: PlaceCreate):
    result = await db.custom_places.update_one({"id": place_id}, {"$set": place.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Place not found")
    updated = await db.custom_places.find_one({"id": place_id}, {"_id": 0})
    return updated


@api_router.delete("/admin/places/{place_id}", dependencies=[Depends(verify_admin)])
async def delete_place(place_id: str):
    result = await db.custom_places.delete_one({"id": place_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Place not found")
    return {"message": "Place deleted successfully"}


@api_router.put("/admin/places/{place_id}/image", dependencies=[Depends(verify_admin)])
async def update_place_image(place_id: str, data: ImageUpdateRequest):
    # Try custom place first
    result = await db.custom_places.update_one(
        {"id": place_id},
        {"$set": {"imageUrl": data.imageUrl, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.matched_count > 0:
        return {"ok": True}
    # Static place — upsert override
    await db.image_overrides.update_one(
        {"place_id": place_id},
        {"$set": {"imageUrl": data.imageUrl, "place_id": place_id, "updated_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True,
    )
    return {"ok": True}


# ---- Vote Endpoints ----

@api_router.post("/vote/create")
async def create_vote(request: VoteCreateRequest):
    if len(request.options) != 2:
        raise HTTPException(status_code=400, detail="Exactly 2 options required")
    vote_id = str(uuid.uuid4())[:8]
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(minutes=5)
    doc = {
        "vote_id": vote_id,
        "options": [{"place": opt, "votes": 0} for opt in request.options],
        "filters": request.filters,
        "created_at": now.isoformat(),
        "expires_at": expires_at.isoformat(),
        "status": "active",
        "winner_index": None,
    }
    await db.votes.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}


@api_router.get("/vote/{vote_id}")
async def get_vote(vote_id: str):
    doc = await db.votes.find_one({"vote_id": vote_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Vote not found")

    # Auto-close if expired
    if doc["status"] == "active":
        expires = datetime.fromisoformat(doc["expires_at"])
        if datetime.now(timezone.utc) > expires:
            v0, v1 = doc["options"][0]["votes"], doc["options"][1]["votes"]
            winner_index = 0 if v0 >= v1 else 1 if v1 > v0 else random.randint(0, 1)
            await db.votes.update_one(
                {"vote_id": vote_id},
                {"$set": {"status": "ended", "winner_index": winner_index}}
            )
            doc["status"] = "ended"
            doc["winner_index"] = winner_index
    return doc


@api_router.post("/vote/{vote_id}/cast")
async def cast_vote(vote_id: str, request: VoteCastRequest):
    doc = await db.votes.find_one({"vote_id": vote_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Vote not found")
    if doc["status"] != "active":
        raise HTTPException(status_code=400, detail="Vote has ended")
    expires = datetime.fromisoformat(doc["expires_at"])
    if datetime.now(timezone.utc) > expires:
        raise HTTPException(status_code=400, detail="Vote has expired")
    if request.option_index not in [0, 1]:
        raise HTTPException(status_code=400, detail="Invalid option index")

    await db.votes.update_one(
        {"vote_id": vote_id},
        {"$inc": {f"options.{request.option_index}.votes": 1}}
    )
    updated = await db.votes.find_one({"vote_id": vote_id}, {"_id": 0})
    return {k: v for k, v in updated.items() if k != "_id"}


# ---- Image Upload & Serve ----

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "gif", "webp"}

@api_router.post("/admin/upload", dependencies=[Depends(verify_admin)])
async def upload_image(file: UploadFile = File(...)):
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in (file.filename or "") else "jpg"
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Unsupported file type")
    path = f"{APP_NAME}/places/{uuid.uuid4()}.{ext}"
    data = await file.read()
    content_type = file.content_type or "image/jpeg"
    try:
        result = put_object(path, data, content_type)
        return {"url": f"/api/files/{result['path']}", "path": result["path"]}
    except Exception as e:
        logger.error(f"Image upload error: {e}")
        raise HTTPException(status_code=500, detail="Upload failed. Try again.")


@api_router.get("/files/{path:path}")
async def serve_file(path: str):
    try:
        data, content_type = get_object(path)
        return Response(content=data, media_type=content_type)
    except Exception as e:
        logger.error(f"File serve error path={path}: {e}")
        raise HTTPException(status_code=404, detail="File not found")


app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
