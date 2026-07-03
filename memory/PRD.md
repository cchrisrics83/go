# Smart AI Chef

## Problem statement
Build an AI-powered meal-planning web app for Malaysian / Singaporean / Thai / Western home cooks. Users:
- select dietary restrictions (halal, vegetarian, no-carb, kids-friendly, meat-feast)
- pick ingredients from 4 categorised bento grids (Vegetables, Seafood & Meat, Soup Ingredients, Canned & Dry Food) — 6 preselected randomly per category, with "select all" and free-text add
- pick plan length (1 / 5 / 7 days, each day = 3 mains + 1 soup)
- get a full menu with ingredient portions, step-by-step instructions, difficulty (easy/medium/hard), AI-generated dish photos, and a consolidated shopping list of missing ingredients
- copy the menu or shopping list to clipboard
- browse anonymous history stored per-browser-session in MongoDB

## Tech stack
- **Backend**: FastAPI, MongoDB (motor), emergentintegrations
  - Claude Sonnet 4.5 (`claude-sonnet-4-5-20250929`) — structured JSON menu generation
  - Gemini Nano Banana (`gemini-3.1-flash-image-preview`) — dish photo generation, returned as base64 data URLs
- **Frontend**: React 19 (CRA), TailwindCSS with brand palette (terracotta / sage / cream), Framer Motion, Lucide icons, Shadcn Sonner toaster
- **Session**: anonymous session_id stored in localStorage

## Architecture
Backend `/api` endpoints:
- `GET  /api/health` — health
- `GET  /api/pantry-defaults` — list of assumed-available pantry items
- `POST /api/menu/generate` — Claude generates full menu JSON; persisted in `menus` collection
- `POST /api/menu/{id}/image` — Gemini generates one dish image; base64 stored back into menu doc
- `GET  /api/menu/{id}` — fetch menu
- `GET  /api/menus?session_id=X` — history (image data stripped from listing payload)
- `DELETE /api/menu/{id}` — remove from history

Frontend pages:
- `/` — Home (planner): diet chips, cuisine chips, 4-category ingredient grid with select-all + shuffle, custom-add input, day selector, sticky Generate CTA
- `/menu/:id` — Results: menu by day, DishCard w/ image, expandable recipe (ingredients + steps + tip), shopping list w/ progress + copy
- `/history` — anonymous history for this browser session

## Pantry defaults (never in shopping list)
cooking oil, soya sauce, dark soya sauce, sesame oil, olive oil, sugar, salt, pepper, black pepper, oyster sauce, chicken rice paste, sichuan mala paste, curry paste, fermented beancurd paste

## Implemented (2026-12)
- Complete flow: Home → generate → Results (with images) → shopping list → copy
- Anonymous history + delete
- Claude Sonnet 4.5 recipe generation with strict JSON schema and diet enforcement rules in system prompt
- Gemini Nano Banana image generation per dish, sequential from the Results page
- Diet-aware output (Claude respects halal/vegetarian/no-carb/kids-friendly/meat-feast)
- Shopping list computed by Claude (only have=false ingredients, deduped, excluding pantry defaults)

## Deferred / not implemented
- Server-generated OG image for menu share URL
- Login/auth (all anonymous by design)
- Grocery-delivery integration (Foodpanda/Amazon Fresh links)
- Dietary macros/nutrition estimation
- Voice input for ingredients
- Multi-locale unit conversion (currently metric-only)

## Next actions
- Add "regenerate this dish" button on Results (calls Claude again with an anti-example)
- Batch image generation w/ parallel calls to reduce total wait
- Persist per-session favourite dishes across menus
