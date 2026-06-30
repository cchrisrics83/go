# Makan Makan - PRD

## Original Problem Statement
Build a web app called "Makan Makan" for office lunch place selection. Office workers spin a wheel to decide where to eat based on: weather, craving, carpool/transport availability, and group size.

## App Name
Makan Makan

## Architecture
- **Frontend**: React (CRA + Craco), Framer Motion, Tailwind CSS, Fonts: Fredoka + Figtree
- **Backend**: FastAPI (Python), MongoDB, emergentintegrations (LLM)
- **AI**: OpenAI gpt-5.4 via Emergent LLM Key (streaming SSE)

## Food Places (23 total)
### Carpark Sheltered with Aircon (5)
- Purple Thai Food, Thaikha, Tiong Bharu Plaza, Great World City, Koufu at Dawson

### Carpark Sheltered without Aircon (6)
- Mice Place, Tiong Bharu Market, Mee Soto Kopitiam, Tiong Bharu HDB Kopitiam, Kim Tian Kopitiam, Margaret Drive Hawker

### Carpark Non-Sheltered without Aircon (9)
- Bukit Merah Hawker Center, Zion Road Hawker Center, Havelock Hawker Center, Teochew Mui, Quan Ji, Outram Road Kampong Chicken Rice, Boon Tong Kee, Mui Song BCM, KeKou Mian

### Walking Distance (3)
- Valley Point, Beo Crescent Hawker Centre, Tianfu Ren Jia Mala

## Filter Logic
- **Without Car** (hard): Only Purple Thai Food, Mee Soto Kopitiam, Valley Point
- **Group >6** (hard): Only Teochew Mui, Quan Ji, Thaikha, Koufu at Dawson
- **Rainy weather** (soft): Exclude non-sheltered carpark places
- **Craving** (soft, fallback to all if no match): Aircon → aircon places, Chinese → chinese cravings, Nice Coffee → coffee cravings

## What's Been Implemented

### Phase 1 - MVP (2025-02)
- ✅ Colorful spin wheel (canvas + framer-motion)
- ✅ Filter panel: transport, weather, craving, group size
- ✅ Real-time filter count (eligible places shown)
- ✅ Error state for incompatible filter combos
- ✅ Spin animation with result modal
- ✅ AI recommendation via streaming LLM (MakanBot)
- ✅ WhatsApp share button
- ✅ Copy shareable link + MongoDB persistence
- ✅ Shared result page (/share/:shareId)
- ✅ Responsive layout (mobile + desktop)
- ✅ Marquee banner, food photo strip

### Phase 2 - Team Vote + Admin (2026-02)
- ✅ Removed "Nice Coffee" craving option
- ✅ Added "Any Place" craving option (bypasses craving filter, default)
- ✅ Team Vote Mode: select 2 places → create shareable vote link
- ✅ Vote page (/vote/:voteId): 5-min countdown, anonymous voting, live results, winner announcement
- ✅ Anti-double-vote via localStorage
- ✅ Admin Panel (/admin): add/edit/delete custom places (no auth)
- ✅ Image upload via Emergent Object Storage (proper storage API)
- ✅ Dynamic places: custom places from MongoDB merged with static list in spin wheel
- ✅ "Manage Places" admin link on home page

## API Endpoints
- `POST /api/ai-recommend` - Streaming AI recommendation (SSE)
- `POST /api/share` - Save result to MongoDB, return share_id
- `GET /api/result/{share_id}` - Fetch shared result
- `GET /api/places` - Get custom places from MongoDB
- `POST /api/admin/places` - Add a custom place
- `PUT /api/admin/places/{id}` - Update a custom place
- `DELETE /api/admin/places/{id}` - Delete a custom place
- `POST /api/admin/upload` - Upload place image to object storage
- `GET /api/files/{path}` - Serve image from object storage
- `POST /api/vote/create` - Create a 5-min team vote session (2 options)
- `GET /api/vote/{vote_id}` - Fetch vote state (auto-closes expired)
- `POST /api/vote/{vote_id}/cast` - Cast anonymous vote

## Prioritized Backlog

### Phase 3 - Weather Auto-detect + History (2026-02)
- ✅ Singapore weather auto-detection via data.gov.sg 2-hr forecast (Queenstown area)
- ✅ No manual weather toggle — shows Auto badge with description + area
- ✅ Removed "What are you craving?" filter section entirely
- ✅ Lunch history: last 5 spins stored in localStorage, shown as "Past Picks" strip
- ✅ Wheel pointer flipped to point south (into the wheel from above)
- ✅ Fixed `/api/ai-recommend` missing route decorator (404 regression fix)
- [x] All filter logic
- [x] AI recommendation
- [x] Share features
- [x] Team Vote Mode
- [x] Admin Panel + Image Upload
- [x] Dynamic places from MongoDB

### Phase 4 - Editable Photos (2026-02)
- ✅ All 23 built-in + custom places shown in Admin Panel with camera overlay
- ✅ `image_overrides` MongoDB collection for static place overrides
- ✅ `GET /api/places` returns `image_overrides` dict
- ✅ `PUT /api/admin/places/{id}/image` updates custom OR static place images
- ✅ Home spin wheel uses overrides immediately on next load

### P1 (Next)
- [ ] Drag-to-reorder custom places in Admin Panel
- [ ] Weather refresh button (mid-day re-detect)

### P2 (Future)
- [ ] Weekly place rotation suggestion
- [ ] Map integration to show distances from office
- [ ] Push notification for lunch reminder

## API Endpoints Summary (updated)
- `GET /api/weather` — Singapore auto weather
- `GET /api/places` — custom_places + image_overrides
- `POST /api/admin/places` — add custom place
- `PUT /api/admin/places/{id}` — edit custom place
- `DELETE /api/admin/places/{id}` — delete custom place
- `PUT /api/admin/places/{id}/image` — update image (any place)
- `POST /api/admin/upload` — upload image to object storage
- `GET /api/files/{path}` — serve image from object storage
- `POST /api/vote/create` — create team vote session
- `GET /api/vote/{id}` — get vote state
- `POST /api/vote/{id}/cast` — cast anonymous vote
- `POST /api/ai-recommend` — streaming AI recommendation (SSE)
- `POST /api/share` — save spin result
- `GET /api/result/{share_id}` — get shared result
