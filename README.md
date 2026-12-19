# SmartWare — Smart Logistics & Warehouse (Next.js)

## Run
npm install
npm run dev
# open http://localhost:3000

## Features
- Dashboard: KPIs, smart reorder alerts, orders chart, stock by category, activity log
- Inventory: add / edit / delete products, search, category filter, stock +/- , bin assignment
- Orders: Kanban pipeline Received -> Picked -> Packed -> Shipped (stock deducted on pick)
- Warehouse map: bin fill heatmap + pick-path optimizer (nearest-neighbour routing)

## Smart logic (lib/smart.js)
- Reorder point = daily demand x (lead time 7d + safety 3d)
- Suggested order = demand for (7 + 3 + 14 days) - current stock
- Pick path = nearest-neighbour route from entrance, compared against list order

All data is simulated (lib/data.js) and saved in browser localStorage.
