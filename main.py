import time
from collections import defaultdict, deque
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from analyzer import AnalysisError, analyze

STATIC = Path(__file__).parent / "static"
app = FastAPI(title="BriefReady")
hits = defaultdict(deque)


class AnalyzeRequest(BaseModel):
    text: str


def limited(ip, limit=8, window=60):
    now, recent = time.time(), hits[ip]
    while recent and now - recent[0] > window:
        recent.popleft()
    if len(recent) >= limit:
        return True
    recent.append(now)
    return False


@app.get("/api/health")
def health():
    return {"ok": True}


# A plain (non-async) function, so FastAPI runs the slow AI call in a worker thread.
@app.post("/api/analyze")
def analyze_route(body: AnalyzeRequest, request: Request):
    forwarded = request.headers.get("x-forwarded-for", "")
    ip = forwarded.split(",")[0].strip() or (request.client.host if request.client else "unknown")
    if limited(ip):
        return JSONResponse({"error": "Too many requests. Wait a minute and try again."}, status_code=429)
    try:
        return analyze(body.text)
    except AnalysisError as error:
        return JSONResponse({"error": str(error)}, status_code=error.status)


@app.get("/")
def index():
    return FileResponse(STATIC / "index.html")


app.mount("/static", StaticFiles(directory=STATIC), name="static")
