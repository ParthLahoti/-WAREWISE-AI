# SmartWare / Warewise AI

Next.js dashboard and API for a shared demonstration warehouse. Includes stock and bin management, order picking, packing, shipping, restocking, and the original rule-based reorder and pick-route calculations.

## Render deployment

[Deploy the Blueprint](https://dashboard.render.com/blueprint/new?repo=https://github.com/ParthLahoti/-WAREWISE-AI) from main. The web service hosts both the UI and API. It uses a private Postgres connection and seeds one demo warehouse on first access. Free Render Postgres expires after 30 days. Export any data you want to keep before then.

- GET /api/health checks database connectivity and service configuration.
- GET /api/warehouse returns the shared demo snapshot. This is publicly readable. Use only fictional inventory and customer data.
- POST /api/warehouse accepts a revision and an action. A stale revision returns 409. The server applies each change in a single conditional write including stock deductions on pick.
- Find WAREHOUSE_KEY in the web service's Environment settings. Enter it when the app prompts on first edit. It stays in session storage for the tab. Share privately only with trusted operators. Reset affects everyone.

## Local setup

Use Node 24, npm ci and a dedicated PostgreSQL database. Set DATABASE_URL and a random WAREHOUSE_KEY in .env.local, then run npm run dev. For production run npm run build followed by npm start. Local browser data from the original ZIP is not imported.
