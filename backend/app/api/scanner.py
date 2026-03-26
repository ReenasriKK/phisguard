from fastapi import APIRouter, HTTPException
from app.models.schemas import ScanRequest, ScanResult
from app.services.detection_service import analyze_url
from app.services.history_service import get_history

router = APIRouter()

@router.post("/scan-url", response_model=ScanResult)
async def scan_url(request: ScanRequest):
    if not request.url or len(request.url) < 4:
        raise HTTPException(status_code=400, detail="Invalid URL")
    url = request.url.strip()
    if not url.startswith("http"):
        url = "https://" + url
    return await analyze_url(url)

@router.get("/history")
async def get_history_endpoint(limit: int = 100, offset: int = 0, status: str = None):
    return get_history().get_all(limit=limit, offset=offset, status_filter=status)

@router.get("/dashboard/stats")
async def get_stats():
    return get_history().get_stats()

@router.get("/health")
async def health():
    return {"status": "ok", "app": "PhishGuard AI", "version": "1.0.0"}
