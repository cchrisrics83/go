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

## What's Been Implemented (2025-02-xx)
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

## API Endpoints
- `POST /api/ai-recommend` - Streaming AI recommendation (SSE)
- `POST /api/share` - Save result to MongoDB, return share_id
- `GET /api/result/{share_id}` - Fetch shared result

## Prioritized Backlog

### P0 (Done)
- [x] Core spin wheel
- [x] All filter logic
- [x] AI recommendation
- [x] Share features

### P1 (Next)
- [ ] User history / "what did we pick last time?"
- [ ] Weekly place rotation suggestion
- [ ] Add more places via admin panel

### P2 (Future)
- [ ] Weather auto-detection (Singapore weather API)
- [ ] Vote/poll mode (let the group vote before spinning)
- [ ] Map integration to show distances
- [ ] Push notification for lunch reminder

## Next Tasks
1. Test on mobile devices for responsiveness
2. Add admin panel for adding new food places
3. Consider Singapore weather API integration for auto weather detection
