from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel
import uuid
from datetime import datetime, timezone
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
    doc = {
        "share_id": share_id,
        "winner": request.winner,
        "filters": request.filters,
        "ai_text": request.ai_text,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.shared_results.insert_one(doc)
    return {"share_id": share_id}


@api_router.get("/result/{share_id}")
async def get_result(share_id: str):
    doc = await db.shared_results.find_one({"share_id": share_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Shared result not found")
    return doc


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
