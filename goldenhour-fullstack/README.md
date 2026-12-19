# GoldenHour EMS - Pokhara (frontend + realtime backend)

## Run
    cd backend
    npm install
    npm start
Open http://localhost:3000 (the server also serves the frontend). Needs internet for Tailwind and the OpenStreetMap map.

## Try the realtime
Open two browser windows on http://localhost:3000:
1. Window A: Dispatch tab, pick a hospital and press "Hold bed".
2. Window B: ER board tab, choose that hospital. The trip appears instantly. Press "Mark patient arrived" to close it.
3. Window B: Hospital admin tab, change ICU beds. Window A updates instantly.
4. Hold the last ICU bed in two windows: the second one is refused (409).

## Structure
    backend/server.js   Express REST API + Socket.IO, data saved in backend/data.json
    frontend/           index.html + js/ (data, routing, map, mist, er, admin, api, app)

## API
    GET   /api/state                 hospitals + trips
    PATCH /api/hospitals/:id         update icu, vent, ct, cath, blood
    POST  /api/trips                 hold an ICU bed (atomic), returns Trip ID
    POST  /api/trips/:id/mist        attach MIST report
    POST  /api/trips/:id/release     release a held bed
    POST  /api/trips/:id/arrive      mark patient arrived
Holds expire after 20 minutes and the bed is released automatically.

## Not production-ready
No login, no HTTPS, JSON file storage, dummy traffic. Add authentication and a real database (PostgreSQL/Supabase) before any real use.
