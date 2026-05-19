"""OpenTelemetry SDK 初始化 — TracerProvider + MeterProvider + OTLP 导出.

架构:
  ┌──────────────────────────────────────────────┐
  │                  Backend                      │
  │  ┌─────────────────────────────────────────┐  │
  │  │  Auto-Instrumentation (FastAPI/DB/Redis) │  │
  │  ├─────────────────────────────────────────┤  │
  │  │  Custom Spans (LangGraph/MCP/LLM)       │  │
  │  ├─────────────────────────────────────────┤  │
  │  │  Prometheus /metrics                    │  │
  │  └─────────────────────────────────────────┘  │
  │         │ OTLP/gRPC           │ HTTP scrape    │
  │         ▼                     ▼               │
  │  ┌─────────────┐    ┌──────────────────┐      │
  │  │ OTel       │    │ Prometheus       │      │
  │  │ Collector   │───▶│ (scrape /metrics)│      │
  │  └──────┬──────┘    └────────┬─────────┘      │
  │         │                    │                 │
  │         ▼                    ▼                 │
  │  ┌──────────┐       ┌──────────┐              │
  │  │  Jaeger  │       │ Grafana  │              │
  │  └──────────┘       └──────────┘              │
  └──────────────────────────────────────────────┘
"""

from __future__ import annotations

import os

from opentelemetry import metrics, trace
from opentelemetry._logs import set_logger_provider
from opentelemetry.exporter.otlp.proto.grpc._log_exporter import OTLPLogExporter
from opentelemetry.exporter.otlp.proto.grpc.metric_exporter import OTLPMetricExporter
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk._logs import LoggerProvider, LoggingHandler
from opentelemetry.sdk._logs.export import BatchLogRecordProcessor
from opentelemetry.sdk.metrics import MeterProvider
from opentelemetry.sdk.metrics.export import PeriodicExportingMetricReader
from opentelemetry.sdk.resources import SERVICE_NAME, Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.sdk.trace.sampling import TraceIdRatioBased

from app.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)

OTEL_EXPORTER_ENDPOINT = os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT", "http://localhost:4317")
OTEL_SAMPLING_RATIO = float(os.getenv("OTEL_SAMPLING_RATIO", "1.0"))
OTEL_SERVICE_NAME = os.getenv("OTEL_SERVICE_NAME", "silver-travel-risk")

# 全局 provider 引用 (shutdown 时使用)
_tracer_provider: TracerProvider | None = None
_meter_provider: MeterProvider | None = None
_logger_provider: LoggerProvider | None = None


def init_observability() -> None:
    """初始化 OpenTelemetry — 必须在 FastAPI lifespan startup 中调用."""
    global _tracer_provider, _meter_provider, _logger_provider

    resource = Resource.create({
        SERVICE_NAME: OTEL_SERVICE_NAME,
        "deployment.environment": os.getenv("DEPLOY_ENV", "development"),
        "service.version": os.getenv("APP_VERSION", "0.2.0"),
    })

    # ── Tracing ────────────────────────────────────────────
    sampler = TraceIdRatioBased(OTEL_SAMPLING_RATIO)
    span_exporter = OTLPSpanExporter(endpoint=OTEL_EXPORTER_ENDPOINT, insecure=True)
    _tracer_provider = TracerProvider(resource=resource, sampler=sampler)
    _tracer_provider.add_span_processor(BatchSpanProcessor(span_exporter))
    trace.set_tracer_provider(_tracer_provider)

    # ── Metrics ────────────────────────────────────────────
    metric_reader = PeriodicExportingMetricReader(
        OTLPMetricExporter(endpoint=OTEL_EXPORTER_ENDPOINT, insecure=True)
    )
    _meter_provider = MeterProvider(resource=resource, metric_readers=[metric_reader])
    metrics.set_meter_provider(_meter_provider)

    # ── Logs → OTLP (非开发环境) ───────────────────────────
    if not settings.DEBUG and OTEL_EXPORTER_ENDPOINT:
        try:
            log_exporter = OTLPLogExporter(endpoint=OTEL_EXPORTER_ENDPOINT, insecure=True)
            _logger_provider = LoggerProvider(resource=resource)
            _logger_provider.add_log_record_processor(BatchLogRecordProcessor(log_exporter))
            set_logger_provider(_logger_provider)

            # 将 stdlib logging → OTel log bridge
            import logging
            otel_handler = LoggingHandler(level=logging.INFO, logger_provider=_logger_provider)
            logging.getLogger().addHandler(otel_handler)
        except Exception:
            logger.warning("otel_log_export_setup_failed", endpoint=OTEL_EXPORTER_ENDPOINT)

    logger.info(
        "otel_initialized",
        service_name=OTEL_SERVICE_NAME,
        endpoint=OTEL_EXPORTER_ENDPOINT,
        sampling_ratio=OTEL_SAMPLING_RATIO,
    )


def shutdown_observability() -> None:
    """优雅关闭 — 刷新所有待发送的 span/metric/log."""
    if _tracer_provider:
        _tracer_provider.shutdown()
    if _meter_provider:
        _meter_provider.shutdown()
    if _logger_provider:
        _logger_provider.shutdown()
    logger.info("otel_shutdown_complete")


def get_tracer(name: str = "silver-travel-risk") -> trace.Tracer:
    return trace.get_tracer(name)


def get_meter(name: str = "silver-travel-risk") -> metrics.Meter:
    return metrics.get_meter(name)
