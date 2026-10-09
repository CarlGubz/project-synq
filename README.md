# Sync (frontend)

React + TypeScript + Vite port of the Sync prototype. Data is still in-memory sample data; a FastAPI backend can replace it later.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
```

## Structure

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

Routes: `/`, `/map`, `/plan`, `/plan/:planId`, `/calendar`, `/circle`, `/deals`.

## Connecting FastAPI later

- All mutations go through actions in `src/store/useStore.ts`; replace the in-memory updates there with API calls.
- Simulated behaviour to swap for real data: vote/RSVP replies (`simulateVotes`, `sendQuick`), live map movement (`movePeople`, driven by an interval in `MapPage`), and the nearby ping (`PingBanner`).
- A dev proxy is stubbed in `vite.config.ts`.
