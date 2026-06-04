from app.api.admin import router as admin_router
from app.api.assess import router as assess_router
from app.api.auth import router as auth_router
from app.api.dashboard import router as dashboard_router
from app.api.feature_flags import router as feature_flags_router
from app.api.live import router as live_router
from app.api.recommend import router as recommend_router
from app.api.report import router as report_router
from app.api.report_artifacts import router as report_artifacts_router
from app.api.upload import router as upload_router
from app.api.upload_input import router as upload_input_router

__all__ = [
    "admin_router",
    "assess_router",
    "auth_router",
    "dashboard_router",
    "feature_flags_router",
    "live_router",
    "recommend_router",
    "report_artifacts_router",
    "report_router",
    "upload_input_router",
    "upload_router",
]
