# Crossfilter Dashboard

A linked-chart dashboard: **React + Vite + plotly.js** frontend, **FastAPI** backend.
All charts share one [crossfilter2](https://github.com/crossfilter/crossfilter)
instance — selecting on any chart filters every other chart and the stat tiles.

Seven pages (see below) build on that single crossfilter, from the interactive
Overview to a 3D [globe.gl](https://github.com/vasturiano/globe.gl) map, a
scrollytelling story, and a flippable [StPageFlip](https://nodlik.github.io/StPageFlip/)
report.

![Overview page](docs/images/overview.png)

## Pages

Seven pages, switched from the tab bar in the header. The **Overview** is the
interactive crossfilter; every other page reads from the *same* crossfilter, so
filters set on the Overview flow through to them (the **Story** page is the one
exception — it always uses the full dataset).

### 1. Overview

The interactive crossfilter. A stat-tile row (orders, revenue, avg order value,
% of all orders) sits above five linked charts plus a US choropleth. Every
gesture below filters every other chart and the tiles:

| Chart | Gesture |
|---|---|
| Orders over time (stacked by category) | drag a horizontal box to select a date range; double-click to reset |
| Revenue by category | click a bar to toggle it into the filter (multi-select) |
| Orders by region (stacked by category) | click a bar to toggle (multi-select) |
| Order amount (stacked by category) | drag to select a $ range; double-click to reset |
| Orders by state (US choropleth) | click a state to toggle it into the filter (multi-select) |

A **Clear all filters** button appears in the header whenever any filter is
active; each card also shows a `filtered ✕` chip to clear just that dimension.
A shared legend maps the five product categories to their fixed colors.

### 2. Breakdown

Read-only views over the same crossfilter: a category → region revenue
**sunburst**, a weekday × category order **heatmap**, and a daily-revenue
**trend** with a 7-day average.

### 3. Flows

A region → category revenue **sankey**, a **radial** (polar bar) chart of orders
by weekday stacked by category, and a revenue **treemap**.

![Flows page](docs/images/flows.png)

### 4. Distribution

Order-amount **violins** per category, a **radar** of each category's share of
orders by region, and an orders-vs-revenue **scatter** with one dot per state.

![Distribution page](docs/images/distribution.png)

### 5. Globe

A [globe.gl](https://github.com/vasturiano/globe.gl) 3D globe: animated **arcs**
from four regional fulfillment hubs to each state, with **cylinders** sized by
order count. Fully crossfilter-linked — clicking a state toggles the same state
filter as the flat map, and Overview filters reshape the arcs.

![Globe page](docs/images/globe.png)

### 6. Story

A scrollytelling walkthrough of the dataset: narrative steps scroll past a
sticky chart panel that changes as each step reaches the middle of the viewport
(IntersectionObserver, no extra dependencies). Includes a four-step 3D globe
sequence that flies from a national view into regional close-ups, highlighting
the states each step discusses. Uses the full dataset, ignoring Overview
filters.

### 7. Report

A flippable book ([StPageFlip](https://nodlik.github.io/StPageFlip/) via
react-pageflip): a cover with headline totals, six chart pages reusing the
dashboard's components, and a back cover. Drag a page corner to turn it.
Filter-aware like the other pages.

## How the linkage works

- The backend serves the full dataset once (`GET /api/orders`); the frontend
  builds a single `crossfilter` from it ([useDashboard.js](frontend/src/useDashboard.js)).
- Each chart renders from a **group on its own dimension**. Crossfilter groups
  exclude their own dimension's filter, so a chart always shows its full axis,
  with values reflecting the *other* charts' selections — the classic
  crossfilter pattern.
- Applying a filter bumps a version counter, which re-renders every chart from
  the (already updated, incremental) groups. Selected marks render in the
  accent blue; marks outside the selection drop to a receding tint.

## Run with Docker (recommended on this machine — Node.js isn't installed)

```sh
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000/api/orders (docs at /docs)

## Run locally without Docker

Backend (Python 3.12):

```sh
cd backend
py -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\uvicorn app.main:app --reload --port 8000
```

Frontend (requires Node 20+, e.g. `winget install OpenJS.NodeJS.LTS`):

```sh
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` to `localhost:8000`.

## Swapping in real data

Replace [backend/app/data.py](backend/app/data.py) with your real source and
keep the record shape (`id, date, category, region, state, amount, quantity`), or
change the fields and update the dimensions/groups in
[useDashboard.js](frontend/src/useDashboard.js) plus the chart components.

## Production notes

The frontend Dockerfile runs the Vite dev server for convenience. For
production, run `npm run build` and serve `dist/` from a static server (nginx,
Caddy) that proxies `/api` to the backend, and pin `allow_origins` in
[backend/app/main.py](backend/app/main.py) accordingly.
