from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .data import generate_orders

app = FastAPI(title="Crossfilter Dashboard API")

# The Vite dev server proxies /api here, so CORS is only needed when the
# frontend talks to this service directly (e.g. a different host/port setup).
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/orders")
def orders() -> list[dict]:
    """Full dataset; the frontend builds its crossfilter from this once."""
    return generate_orders()
