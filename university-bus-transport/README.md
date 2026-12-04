# University Bus Transport Management System

MCA minor project – admin dashboard for managing university buses, drivers, routes and compliance documents.

## Run in VS Code

Requires Node.js 18+ (check with `node -v`).

```bash
cd university-bus-transport
npm install
npm run dev
```

Open http://localhost:5173 (it opens automatically).

**Demo login:** `admin` / `admin123` (frontend-only demo login, not real security).

Other commands: `npm run build` (production build), `npm run preview` (serve the build).

## What works

| Area | Features |
|---|---|
| Dashboard | 6 summary cards computed from data, simulated fleet map, document expiry alerts, recent registrations, driver duty status, bus status overview, upcoming trips, recent activity |
| Buses | Table, search (bus no./registration/model), status filter, add / edit / delete (with confirmation), validated form, Bus Details page with driver, route and documents |
| Drivers | Stat cards (Total / Active / On Duty / Off Duty), search + duty/employment filters, add / edit / delete, Driver Details page |
| Documents | RC, Insurance, PUC, Permit, Fitness, Driving Licence; status (Valid / Expiring Soon ≤30 days / Expired) calculated from expiry date; search + filters; add / edit / delete; optional real file upload (PDF/PNG/JPG ≤1.5 MB); Document Details page |
| Routes | Table, search, status filter, add / edit / delete, Route Details with stop timeline |
| Other | Notifications (in-app expiry alerts), Reports (CSV export), Settings (reset sample data), Users (placeholder), Login / Logout |

All data is **fictional sample data** saved in the browser's `localStorage`, so changes survive a refresh. Use **Settings → Reset sample data** to restore the original data before a demo.

Sample documents have **no file attached**; their detail page says so and shows a clearly labelled generated summary instead of a fake scan. Upload a file via Edit to see a real preview.

## Not implemented yet

- Backend (Node.js / Express) and MongoDB – data is currently in `localStorage`
- Real authentication and the Users module
- Live GPS tracking (the dashboard map is a **simulation**; Google Maps API planned)
- WhatsApp notifications (WhatsApp Business API planned)
- Mobile app for students and staff

## Project structure

```
src/
  App.jsx                 routes
  context/DataContext.jsx all data + CRUD + derived stats (swap for API calls later)
  context/AuthContext.jsx demo login
  data/seed.js            sample data
  components/             layout, modal, badges, forms/
  pages/                  Dashboard, Buses, BusDetails, Drivers, DriverDetails,
                          Documents, DocumentDetails, Routes, RouteDetails, ...
  utils/                  date helpers, constants, storage
  styles/index.css        navy/white theme
```

Relationships: a bus owns its driver and route. A driver's bus/route and a route's bus/driver are derived from the buses, so they can never disagree.

## Adding the backend later

Keep the function names in `DataContext.jsx` (`addBus`, `updateBus`, `deleteBus`, …) and replace their bodies with `fetch` calls to an Express + MongoDB API; the pages will not need to change.
