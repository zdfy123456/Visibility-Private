"""Event helpers for assessment use cases."""

from sqlalchemy.ext.asyncio import AsyncSession

from app.agent.safety import PIIAuditResult
from app.core.logging import get_logger
from app.events.bootstrap import get_publisher
from app.events.schemas import AgentTracePayload, EventType
from app.models.audit import PIIAuditLog

logger = get_logger(__name__)


async def emit_event(event_type: EventType, payload: dict, trace_id: str, itinerary_id: str) -> None:
    """Emit an assessment event without blocking the main pipeline."""
    try:
        publisher = get_publisher()
        await publisher.publish(
            event_type=event_type,
            payload=payload,
            trace_id=trace_id,
            itinerary_id=itinerary_id,
        )
    except Exception as exc:
        logger.warning("event_emit_failed", event_type=event_type.value, error=str(exc))


async def emit_agent_trace(
    step: str,
    status: str,
    trace_id: str,
    it_id: str,
    progress_pct: float,
    elapsed_ms: float,
    events: list | None = None,
    errors: list | None = None,
) -> None:
    """Emit agent.trace for the frontend realtime view."""
    await emit_event(
        EventType.AGENT_TRACE,
        AgentTracePayload(
            current_step=step,
            status=status,
            progress_pct=progress_pct,
            elapsed_ms=elapsed_ms,
            events=events or [],
            errors=errors or [],
        ).model_dump(),
        trace_id,
        it_id,
    )


async def log_pii_audit(db: AsyncSession, audit: PIIAuditResult) -> None:
    """Persist a PII audit entry without failing the assessment flow."""
    try:
        entry = PIIAuditLog(**audit.to_db_dict())
        db.add(entry)
        await db.commit()
    except Exception:
        await db.rollback()
        logger.warning("pii_audit_db_write_failed")
