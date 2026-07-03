"""Smart AI Chef - FastAPI backend.

Endpoints:
- POST /api/menu/generate       Generate a menu (1/5/7 days) via Claude Sonnet 4.5
- POST /api/menu/{id}/image     Generate/refresh a dish image via Gemini Nano Banana
- GET  /api/menu/{id}           Fetch stored menu
- GET  /api/menus?session_id=X  List a user's history
- DELETE /api/menu/{id}         Delete a menu
- GET  /api/health              Health check
"""

import asyncio
import base64
import json
import logging
import os
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, ConfigDict, Field
from starlette.middleware.cors import CORSMiddleware

from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# ---------- Config ----------
MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")

CLAUDE_MODEL = "claude-sonnet-4-5-20250929"
GEMINI_IMAGE_MODEL = "gemini-3.1-flash-image-preview"

PANTRY_DEFAULTS = [
    "cooking oil",
    "soya sauce",
    "dark soya sauce",
    "sesame oil",
    "olive oil",
    "sugar",
    "salt",
    "pepper",
    "black pepper",
    "oyster sauce",
    "chicken rice paste",
    "sichuan mala paste",
    "curry paste",
    "fermented beancurd paste",
]

VALID_DIETS = {"halal", "vegetarian", "no-carb", "kids-friendly", "meat-feast"}
VALID_CUISINES = {"malaysian", "singaporean", "thai", "western"}
VALID_DAYS = {1, 5, 7}

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="Smart AI Chef")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


# ---------- Models ----------
class MenuGenerateRequest(BaseModel):
    session_id: str
    diets: List[str] = Field(default_factory=list)
    ingredients: List[str] = Field(default_factory=list)
    cuisines: List[str] = Field(default_factory=lambda: ["malaysian", "singaporean", "thai", "western"])
    days: int = 1


class Dish(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    type: str  # "main" | "soup"
    cuisine: str
    difficulty: str  # easy | medium | hard
    prep_minutes: int
    cook_minutes: int
    ingredients: List[dict]  # [{name, quantity, unit, have}]
    instructions: List[str]
    tips: Optional[str] = None
    image: Optional[str] = None  # base64 data URL
    image_prompt: Optional[str] = None


class DayPlan(BaseModel):
    day: int
    label: str
    dishes: List[Dish]


class Menu(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    diets: List[str]
    cuisines: List[str]
    days: int
    provided_ingredients: List[str]
    plan: List[DayPlan]
    shopping_list: List[dict]  # [{name, quantity, unit, category}]
    status: str = "pending"  # pending | ready | failed
    error: Optional[str] = None


class ImageRequest(BaseModel):
    dish_id: str


# ---------- Helpers ----------
def _validate_generate(req: MenuGenerateRequest) -> None:
    if req.days not in VALID_DAYS:
        raise HTTPException(status_code=400, detail="days must be 1, 5, or 7")
    if not req.ingredients:
        raise HTTPException(status_code=400, detail="Please select at least one ingredient")
    bad_diets = [d for d in req.diets if d not in VALID_DIETS]
    if bad_diets:
        raise HTTPException(status_code=400, detail=f"Invalid diets: {bad_diets}")
    if not req.cuisines:
        req.cuisines = ["malaysian", "singaporean", "thai", "western"]
    bad_cuisines = [c for c in req.cuisines if c not in VALID_CUISINES]
    if bad_cuisines:
        raise HTTPException(status_code=400, detail=f"Invalid cuisines: {bad_cuisines}")


def _system_prompt() -> str:
    return (
        "You are Smart AI Chef, an expert home-cooking assistant for Malaysian, Singaporean, "
        "Thai and Western cuisines. You design dinner menus optimised around what the user "
        "already has at home, respect dietary constraints strictly, and write clear, "
        "beginner-friendly recipes with precise portioning and difficulty ratings.\n\n"
        "STRICT RULES:\n"
        "1. Respond with a SINGLE valid JSON object matching the schema exactly. "
        "No prose, no markdown fences, no comments.\n"
        "2. Every day must have exactly 3 mains + 1 soup.\n"
        "3. Across the whole week, minimise dish repetition — variety of proteins, cuisines, techniques.\n"
        "4. Difficulty ∈ {easy, medium, hard}. Kids-friendly diet = mostly easy.\n"
        "5. Halal: no pork, no lard, no shaoxing wine, no alcohol in cooking.\n"
        "6. Vegetarian: no meat, no seafood, no fish sauce, no chicken/pork stock. Eggs & dairy allowed.\n"
        "7. No-carb: skip rice, noodles, potatoes, bread. Use cauliflower rice / veggies instead.\n"
        "8. Meat-feast: at least 2 of 3 mains should be meat/protein heavy.\n"
        "9. Ingredient quantities MUST include a numeric quantity and a unit "
        "(g, ml, tbsp, tsp, pcs, cloves, cups). Never write 'to taste' as the only quantity — give a starting amount.\n"
        "10. In each dish's ingredients list, set have=true if the ingredient (or a close variant) "
        "is in the user's provided list OR pantry_defaults, otherwise have=false.\n"
        "11. Shopping list = union of all have=false ingredients across the whole plan, deduplicated by name, "
        "with quantities summed where reasonable."
    )


def _user_prompt(req: MenuGenerateRequest) -> str:
    diet_labels = {
        "halal": "Halal (no pork, no alcohol/shaoxing)",
        "vegetarian": "Vegetarian (no meat/seafood/fish sauce/meat stocks)",
        "no-carb": "No-carb (no rice, noodles, bread, potato)",
        "kids-friendly": "Kids-friendly (mild spice, familiar flavours, mostly easy difficulty)",
        "meat-feast": "Meat-feast (protein-heavy, generous meat portions)",
    }
    diet_text = "; ".join(diet_labels[d] for d in req.diets) if req.diets else "None"
    cuisine_text = ", ".join(c.capitalize() for c in req.cuisines)

    day_labels = {1: "1 day", 5: "5 days (Mon-Fri)", 7: "7 days (Mon-Sun)"}

    schema = {
        "plan": [
            {
                "day": 1,
                "label": "Monday",
                "dishes": [
                    {
                        "name": "Garlic Prawns Claypot",
                        "type": "main",
                        "cuisine": "malaysian",
                        "difficulty": "easy",
                        "prep_minutes": 10,
                        "cook_minutes": 15,
                        "ingredients": [
                            {"name": "prawns", "quantity": 400, "unit": "g", "have": True},
                            {"name": "garlic", "quantity": 6, "unit": "cloves", "have": True},
                            {"name": "oyster sauce", "quantity": 1, "unit": "tbsp", "have": True},
                        ],
                        "instructions": [
                            "Peel and devein prawns.",
                            "Heat oil in claypot, add garlic until golden.",
                            "Add prawns, oyster sauce, toss for 3-4 minutes.",
                        ],
                        "tips": "Rest 1 minute before serving.",
                        "image_prompt": "top-down photograph of Malaysian garlic prawns claypot",
                    }
                ],
            }
        ],
        "shopping_list": [
            {"name": "prawns", "quantity": 400, "unit": "g", "category": "seafood"}
        ],
    }

    return (
        f"Design a dinner plan.\n\n"
        f"PLAN LENGTH: {day_labels[req.days]} ({req.days} day{'s' if req.days > 1 else ''}, "
        f"each day = 3 mains + 1 soup).\n"
        f"DIETARY RESTRICTIONS: {diet_text}\n"
        f"CUISINES TO ROTATE: {cuisine_text}\n\n"
        f"USER'S AVAILABLE INGREDIENTS (ingredients they already have):\n"
        f"{', '.join(req.ingredients) if req.ingredients else '(none — must build a list from scratch)'}\n\n"
        f"PANTRY DEFAULTS (always assumed available, no need to list in shopping list):\n"
        f"{', '.join(PANTRY_DEFAULTS)}\n\n"
        f"For every dish also include an `image_prompt` — a short 12-20 word visual description "
        f"for generating an appetising top-down food photo (ceramic bowl, warm wood surface, "
        f"soft natural light).\n\n"
        f"Return JSON matching exactly this shape:\n{json.dumps(schema, indent=2)}\n\n"
        f"REMINDER: A shopping_list at the top level, listing only ingredients with have=false, "
        f"summed/deduplicated across the whole plan. Do NOT include pantry defaults in the shopping list."
    )


def _extract_json(text: str) -> dict:
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    # Try direct parse
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    # Extract first {...} block
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        raise ValueError("No JSON object found in model response")
    return json.loads(match.group(0))


async def _call_claude(system: str, user: str) -> str:
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="EMERGENT_LLM_KEY not configured")
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"chef-{uuid.uuid4()}",
        system_message=system,
    ).with_model("anthropic", CLAUDE_MODEL)
    response = await chat.send_message(UserMessage(text=user))
    return response if isinstance(response, str) else str(response)


async def _generate_image(prompt: str) -> Optional[str]:
    if not EMERGENT_LLM_KEY:
        return None
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"chef-img-{uuid.uuid4()}",
            system_message="You generate appetising, realistic food photography.",
        ).with_model("gemini", GEMINI_IMAGE_MODEL).with_params(modalities=["image", "text"])
        full_prompt = (
            f"A high-quality appetising food photograph. {prompt}. "
            "Top-down view, natural warm lighting, ceramic bowl on wood surface, shallow depth of field, "
            "vibrant colours, no text, no watermarks."
        )
        _, images = await chat.send_message_multimodal_response(UserMessage(text=full_prompt))
        if not images:
            return None
        img = images[0]
        return f"data:{img['mime_type']};base64,{img['data']}"
    except Exception as exc:
        logger.warning("Image generation failed: %s", exc)
        return None


# ---------- Endpoints ----------
@api_router.get("/health")
async def health():
    return {"ok": True, "service": "smart-ai-chef"}


@api_router.get("/pantry-defaults")
async def pantry_defaults():
    return {"pantry": PANTRY_DEFAULTS}


@api_router.post("/menu/generate")
async def generate_menu(req: MenuGenerateRequest):
    _validate_generate(req)

    # Create a pending menu doc first, return immediately, generate in background.
    menu = Menu(
        session_id=req.session_id,
        diets=req.diets,
        cuisines=req.cuisines,
        days=req.days,
        provided_ingredients=req.ingredients,
        plan=[],
        shopping_list=[],
        status="pending",
    )
    doc = menu.model_dump()
    await db.menus.insert_one(doc)

    asyncio.create_task(_run_generation(menu.id, req))

    return {"menu_id": menu.id, "id": menu.id, "status": "pending"}


async def _run_generation(menu_id: str, req: MenuGenerateRequest) -> None:
    system = _system_prompt()
    user = _user_prompt(req)
    try:
        raw = await _call_claude(system, user)
        parsed = _extract_json(raw)
    except Exception as exc:  # noqa: BLE001
        logger.exception("Generation failed for menu %s", menu_id)
        await db.menus.update_one(
            {"id": menu_id},
            {"$set": {"status": "failed", "error": str(exc)[:400]}},
        )
        return

    plan_data = parsed.get("plan", [])
    shopping = parsed.get("shopping_list", [])

    day_plans: List[dict] = []
    for day_entry in plan_data:
        dishes = []
        for d in day_entry.get("dishes", []):
            dish = Dish(
                name=d.get("name", "Untitled dish"),
                type=d.get("type", "main"),
                cuisine=d.get("cuisine", "malaysian"),
                difficulty=d.get("difficulty", "medium"),
                prep_minutes=int(d.get("prep_minutes", 10) or 10),
                cook_minutes=int(d.get("cook_minutes", 15) or 15),
                ingredients=d.get("ingredients", []),
                instructions=d.get("instructions", []),
                tips=d.get("tips"),
                image_prompt=d.get("image_prompt"),
            )
            dishes.append(dish.model_dump())
        day_plans.append(
            {
                "day": int(day_entry.get("day", len(day_plans) + 1)),
                "label": day_entry.get("label", f"Day {len(day_plans) + 1}"),
                "dishes": dishes,
            }
        )

    await db.menus.update_one(
        {"id": menu_id},
        {
            "$set": {
                "status": "ready",
                "plan": day_plans,
                "shopping_list": shopping,
                "error": None,
            }
        },
    )


@api_router.post("/menu/{menu_id}/image")
async def generate_dish_image(menu_id: str, body: ImageRequest):
    menu = await db.menus.find_one({"id": menu_id}, {"_id": 0})
    if not menu:
        raise HTTPException(status_code=404, detail="Menu not found")

    target = None
    for day in menu.get("plan", []):
        for dish in day.get("dishes", []):
            if dish.get("id") == body.dish_id:
                target = dish
                break
        if target:
            break

    if not target:
        raise HTTPException(status_code=404, detail="Dish not found in menu")

    # Cached in the separate dish_images collection
    cached = await db.dish_images.find_one(
        {"menu_id": menu_id, "dish_id": body.dish_id}, {"_id": 0, "data_url": 1}
    )
    if cached and cached.get("data_url"):
        return {"image": cached["data_url"], "cached": True}

    prompt = target.get("image_prompt") or target.get("name", "an appetising home-cooked dish")
    data_url = await _generate_image(prompt)
    if not data_url:
        return {"image": None, "cached": False}

    await db.dish_images.update_one(
        {"menu_id": menu_id, "dish_id": body.dish_id},
        {
            "$set": {
                "menu_id": menu_id,
                "dish_id": body.dish_id,
                "data_url": data_url,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        },
        upsert=True,
    )
    # Mark on menu doc for quick lookup (no data stored here)
    await db.menus.update_one(
        {"id": menu_id, "plan.dishes.id": body.dish_id},
        {"$set": {"plan.$[d].dishes.$[dish].has_image": True}},
        array_filters=[{"d.dishes.id": body.dish_id}, {"dish.id": body.dish_id}],
    )
    return {"image": data_url, "cached": False}


@api_router.get("/menu/{menu_id}/image/{dish_id}")
async def get_dish_image(menu_id: str, dish_id: str):
    doc = await db.dish_images.find_one(
        {"menu_id": menu_id, "dish_id": dish_id}, {"_id": 0, "data_url": 1}
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Image not found")
    return {"image": doc["data_url"]}


@api_router.get("/menu/{menu_id}")
async def get_menu(menu_id: str):
    menu = await db.menus.find_one({"id": menu_id}, {"_id": 0})
    if not menu:
        raise HTTPException(status_code=404, detail="Menu not found")
    return menu


@api_router.get("/menus")
async def list_menus(session_id: str, limit: int = 20):
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    cursor = db.menus.find({"session_id": session_id}, {"_id": 0}).sort("created_at", -1).limit(limit)
    items = await cursor.to_list(length=limit)
    return {"menus": items}


@api_router.delete("/menu/{menu_id}")
async def delete_menu(menu_id: str, session_id: str):
    result = await db.menus.delete_one({"id": menu_id, "session_id": session_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Menu not found")
    await db.dish_images.delete_many({"menu_id": menu_id})
    return {"deleted": True}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
