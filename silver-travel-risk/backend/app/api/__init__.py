from app.api.upload import router as upload_router
from app.api.assess import router as assess_router
from app.api.report import router as report_router

__all__ = [
    "upload_router",
    "assess_router",
    "report_router",
]
