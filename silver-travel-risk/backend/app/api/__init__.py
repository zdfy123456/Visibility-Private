from app.api.assess import router as assess_router
from app.api.live import router as live_router
from app.api.recommend import router as recommend_router
from app.api.report import router as report_router
from app.api.upload import router as upload_router

__all__ = [
    "assess_router",
    "live_router",
    "recommend_router",
    "report_router",
    "upload_router",
]
