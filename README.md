# Synq

A mobile-first app for finding the next time you and your friends are all free, seeing where everyone is, and picking somewhere to go.

| Folder | What it is |
| --- | --- |
| [`frontend/`](frontend) | React + TypeScript + Vite app (still on in-memory sample data) |
| [`backend/`](backend) | FastAPI + SQLite API with AI scheduling, live friend map, and place recommendations (Philippines) |

- [Backend](#backend)
- [Frontend](#frontend)
- [Changelog](#changelog)

---

## Backend

### Quick start

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # then edit (see "Configuration")
uvicorn app.main:app --reload   # http://localhost:8000  (docs: /docs)
pytest                          # 12 tests, no network or API keys needed
```

The frontend dev server proxies `/api` to `localhost:8000` (`frontend/vite.config.ts`), so run both side by side.
The SQLite file (`synq.db`) and tables are created on first start.

### What it does

1. **Friends' calendars.** Users connect with friends (request/accept by email). A friend's schedule is exposed as **busy blocks only**: the title is hidden ("Busy") unless the owner marks an event `visibility: "details"`.
2. **AI "next time we can meet".** The server computes the times when you and every selected friend are all free. The LLM then picks the best one and explains why (it can also read a free-text wish such as "weekend dinner, not too late").
3. **Friend map.** Clients push their location; friends' latest positions come back, filtered by each friend's sharing mode.
4. **Recommendations for the free slot.** Restaurants, cafes, bars, parks and activities near the group's midpoint, ranked by the weather forecast, the time of day and whether the day is a public holiday.

### How the AI is used (and kept safe)

The LLM is **never trusted to invent times or places**.

- Scheduling is deterministic (`app/services/scheduling.py`): it subtracts everyone's busy time from a daily window (default 09:00 to 22:00 Manila time), never suggests the past, and scores slots (weekend +2, public holiday +2, evening +1, a longer window slightly higher, sooner slightly higher).
- `POST /api/availability/suggest` passes the top candidate slots, as a numbered list, to the LLM, which returns only `{best_index, explanation}`. An index that is out of range or not an integer is discarded.
- Free text from users is wrapped in `<preference>` tags and the system prompt says to treat it as data.
- With no `LLM_API_KEY`, or when the LLM call fails, every endpoint still works and returns the highest-scoring slot with a generic explanation (`ai_used: false`).

**LLM provider.** One OpenAI-compatible client (`app/services/llm.py`). The default is **Gemini 2.5 Flash-Lite**, which has a free tier. Cheap Chinese models use the same protocol, so switching is only a `.env` change:

| Provider | `LLM_BASE_URL` | `LLM_MODEL` |
| --- | --- | --- |
| Gemini (default) | `https://generativelanguage.googleapis.com/v1beta/openai` | `gemini-2.5-flash-lite` |
| DeepSeek | `https://api.deepseek.com` | `deepseek-chat` |
| Qwen (Alibaba) | `https://dashscope-intl.aliyuncs.com/compatible-mode/v1` | `qwen-flash` |

Model names and prices change often; check the provider's page before relying on them. Only the Gemini default has been written against its documented endpoint. No provider has been called with a real key during development (see "Known limitations").

### Philippines data sources

| Need | Source | Key? |
| --- | --- | --- |
| Restaurants, cafes, bars, parks, activities | [OpenStreetMap via Overpass API](https://overpass-api.de) | none |
| Better ratings and price levels (optional) | [Foursquare Places API](https://docs.foursquare.com/) | `FOURSQUARE_API_KEY` |
| Weather (rain chance, temperature, up to 16 days ahead) | [Open-Meteo](https://open-meteo.com) | none |
| Public holidays (`PH`) | [Nager.Date](https://date.nager.at) | none |
| Time zone | `Asia/Manila` (UTC+8, no DST) | n/a |

### API reference

All routes are under `/api`. Everything except `auth/*` and `health` needs `Authorization: Bearer <token>`. Interactive docs: `/docs`.

| Method and path | Purpose |
| --- | --- |
| `POST /auth/register`, `POST /auth/login` | Returns `{access_token}` |
| `GET /me`, `PATCH /me` | Profile; `share_mode`: `off` (default), `plans`, `always` |
| `GET /friends` | Accepted friends |
| `POST /friends/requests` `{email}` | Send a request (if they already asked you, it accepts) |
| `GET /friends/requests` | Pending, with `direction` incoming/outgoing |
| `POST /friends/requests/{id}/accept` | Accept an incoming request |
| `DELETE /friends/{user_id}` | Unfriend, decline or cancel |
| `GET/POST /groups`, `DELETE /groups/{id}` | Friend circles (members must be your friends) |
| `GET/POST /calendar/events`, `PUT/DELETE /calendar/events/{id}` | Your events. `is_plan: true` marks a meet-up (used by `plans` location sharing) |
| `GET /calendar/friends?start&end&friend_ids=` | Friends' busy blocks (all friends if `friend_ids` is omitted) |
| `POST /availability/slots` | Common free windows, best first |
| `POST /availability/suggest` | AI-chosen best slot + explanation (`ai_used` tells you whether the LLM answered) |
| `PUT /location`, `DELETE /location` | Push or clear your position |
| `GET /location/friends` | Friends' positions, nearest first (see privacy below) |
| `POST /recommendations` | Places for a slot: weather, holiday, ranked places, AI tip |
| `GET /health` | Status and whether an LLM is configured |

Example, find a 2-hour hangout with two friends in the next two weeks:

```http
POST /api/availability/suggest
{ "friend_ids": [2, 3], "duration_minutes": 120, "horizon_days": 14,
  "prompt": "weekend, dinner time" }
```

```json
{ "best": { "start": "2026-10-17T09:00:00+00:00", "end": "2026-10-17T14:00:00+00:00",
            "duration_minutes": 300, "score": 4.6, "tags": ["weekend", "evening"] },
  "explanation": "Saturday evening works for all three of you and is free until late.",
  "ai_used": true, "slots": [ "..." ] }
```

Then feed `best.start` / `best.end` to `POST /recommendations` (`kind`: `any`, `food`, `coffee`, `drinks`, `activity`, `park`; optional `lat`/`lng`, otherwise the midpoint of everyone's last known location, otherwise central Manila).

**Time handling.** Datetimes with an offset are honoured. A datetime without an offset is read as Asia/Manila wall time. Responses always carry an explicit offset (UTC).

### Privacy rules enforced by the server

- You can only read the schedule or location of **accepted friends**; passing someone else's id returns 403.
- Friends see **busy/free only** unless the event owner opts in per event.
- Location is **off by default**. `plans` shares only from 3 hours before until the end of an event marked `is_plan`. `always` shares whenever the app has pinged in the last 30 minutes. Stale pings are never returned.
- The friend-request endpoint answers "No user with that email" identically for unknown emails and for yourself.

### Configuration (`backend/.env`)

See [`backend/.env.example`](backend/.env.example). Important ones: `SECRET_KEY` (**set a long random value outside development**), `DATABASE_URL`, `CORS_ORIGINS`, `LLM_API_KEY` / `LLM_BASE_URL` / `LLM_MODEL`, `FOURSQUARE_API_KEY`.

### Layout

```
backend/app/
  main.py, config.py, db.py, models.py, schemas.py, security.py, deps.py
  routers/   auth, friends (+groups), calendar, availability, location, recommendations
  services/  scheduling (free-time maths), llm, places (OSM/Foursquare), context (weather, holidays), timeutil, http (cache)
backend/tests/   scheduling unit tests + API tests (external services stubbed)
```

### Known limitations

- **Not verified live:** the LLM calls (no API key was available while developing; the logic is tested with the LLM stubbed) and the Foursquare integration (written from its documentation; the category ids and `2025-06-17` API version header may need adjusting). Verified live: Open-Meteo, Nager.Date holidays and Overpass place search.
- **The public Overpass server is flaky** (rate limits and 504s). Failures are logged and the endpoint returns an empty `places` list rather than an error. Results are cached for 6 hours. For production, self-host Overpass or add a Foursquare key.
- OpenStreetMap coverage is thin for ratings and has no prices; recommendations ignore opening hours.
- Location is pull-based (the app polls `GET /location/friends`); there is no WebSocket or push yet.
- No migrations (tables are created with `create_all`), no rate limiting, tokens are not revocable, and the in-process cache is per worker. Move to Postgres and Alembic before real deployment.
- Calendar import (Google/Apple) is not built: events are created through the API.

---

## Frontend

React + TypeScript + Vite port of the Sync prototype. Data is still in-memory sample data; the backend above is ready to replace it.

### Run

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
```

### Structure

```
src/
  types.ts                 shared domain types (Person, Group, Plan, Album, Venue ...)
  data/seed.ts             sample data (swap for API responses)
  lib/                     time formatting, availability maths, placeholder photos
  store/useStore.ts        zustand store: all state + actions
  components/ui/           reusable primitives (Button, Chip, Pill, Avatar, Segmented, Toggle, Card ...)
  components/layout/       AppShell, TabBar, Toast, ThemeButton
  features/                feature components (plan, map, calendar, circle, photos, venues)
  pages/                   one routed page per tab
```

Routes: `/login`, then (login required) `/`, `/map`, `/plan`, `/plan/:planId`, `/calendar`, `/circle`, `/deals`.

### Login and accounts

- `/login` has log-in and sign-up (name, email, password of at least 8 characters) and talks to the backend `/api/auth/*`. Run the backend first, otherwise the form shows "Cannot reach the server".
- The token is stored in `localStorage` (`synq.token`) and sent as a Bearer header by `src/lib/api.ts`. `src/store/useAuth.ts` holds the token and the profile, restores the session on reload, and signs out if the token is rejected (401).
- Every route except `/login` is behind `RequireAuth` in `src/App.tsx`; logged-out visitors are redirected to `/login`, logged-in visitors skip it.
- The home screen greets the logged-in user by name (`Hi, <name>`), shows today's real date, and has a **Log out** button. The "you" avatar (initial and colour) and the "You" chip in the calendar come from the account too. The placeholder name and initial are gone.
- Still sample data: the other people (Natalie, Hasley, ...), plans, venues and deals, until those screens are wired to the API.

### Connecting the frontend to the backend

- `/api` is proxied to `http://localhost:8000` in dev (`vite.config.ts`).
- All mutations go through actions in `src/store/useStore.ts`; replace the in-memory updates there with API calls.
- Mapping from simulated behaviour to endpoints: friends/groups → `/friends`, `/groups`; calendar and `availability.ts` overlap maths → `/calendar/friends`, `/availability/*`; live map movement (`movePeople`) → `/location/friends`; venue list (`seed.ts`) → `/recommendations`. Venue fields differ (the API returns `kind`, `cuisine`, `distance_km`, `rating`, `price`, `tags`); `deal`, `mins` and the colour are frontend-only for now.

---

## Changelog

### Backend added
- New `backend/` FastAPI service: JWT auth (scrypt password hashing), friends and groups, calendar events, friend busy-block schedules, deterministic common-free-time search, AI slot selection (Gemini Flash-Lite by default, DeepSeek/Qwen by config), location sharing with off/plans/always modes, and place recommendations using OpenStreetMap/Foursquare, Open-Meteo weather and Philippine public holidays.
- 12 automated tests (`backend/tests`), all external services stubbed.
- `.gitignore`: ignores backend virtualenv, `.env`, SQLite files and caches.
- `frontend/vite.config.ts`: enabled the `/api` dev proxy to `localhost:8000` (previously commented out).
- Frontend login: `/login` page (log in / sign up), `useAuth` store, `lib/api.ts` fetch client, route guard, log-out button; the home greeting, date and "you" avatar/colour now come from the signed-in account instead of the hard-coded "Danica" / "D".
- This README restructured into Backend / Frontend / Changelog sections; the frontend content is unchanged apart from the connection notes.
