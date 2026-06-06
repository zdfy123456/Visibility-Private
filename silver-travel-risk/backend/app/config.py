"""应用配置 — 从环境变量加载."""

import warnings

from pydantic_settings import BaseSettings, SettingsConfigDict

from app.core.encryption import init_encryption


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str
    REDIS_URL: str = "redis://localhost:6379/0"

    DASHSCOPE_API_KEY: str = ""
    DASHSCOPE_MODEL: str = "qwen-plus"
    LLM_BASE_URL: str = "https://dashscope.aliyuncs.com/compatible-mode/v1"

    JWT_SECRET: str = ""
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440

    ENCRYPTION_KEY: str = ""
    MAX_FILE_SIZE_MB: int = 10
    RATE_LIMIT_PER_MINUTE: int = 10

    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
    ]

    # ---- 超时配置 ----
    LLM_TIMEOUT_SECONDS: int = 30
    PARSE_TIMEOUT_SECONDS: int = 60
    PIPELINE_TIMEOUT_SECONDS: int = 120
    MAX_PDF_PAGES: int = 50
    OCR_TIMEOUT_SECONDS: int = 60

    # ---- LLM 并发控制 ----
    MAX_CONCURRENT_LLM_CALLS: int = 5

    # ---- IP 白名单 (Phase C 灰度) ----
    IP_WHITELIST_ENABLED: bool = False
    IP_WHITELIST_ALLOWED: str = ""  # 逗号分隔的 CIDR, 如 "10.0.0.0/8,172.16.0.0/12"
    IP_WHITELIST_BYPASS_DOCS: bool = True  # 允许 /docs 和 /health 不受限制

    # ---- DashScope 用量监控 (Phase C 灰度) ----
    DASHSCOPE_MONTHLY_BUDGET_CNY: float = 100.0  # 月度预算上限 (元)

    # ---- 调试 ----
    ENV: str = "development"
    DEBUG: bool = False

    @property
    def is_production(self) -> bool:
        return self.ENV.lower() in {"prod", "production"}

    def __post_init__(self) -> None:
        """启动时校验关键安全配置。"""
        if not self.JWT_SECRET:
            raise ValueError(
                "JWT_SECRET 未配置 — 请在 .env 中设置，或设置环境变量 JWT_SECRET"
            )
        if len(self.JWT_SECRET) < 32:
            raise ValueError(
                "JWT_SECRET 长度不足 (< 32 字符) — 请使用至少 32 字符的随机字符串"
            )
        if not self.ENCRYPTION_KEY:
            warnings.warn(
                "ENCRYPTION_KEY 未配置 — 健康数据将明文存储。"
                "生产环境必须设置 Base64 编码的 32 字节密钥。"
                "生成方式: python -c \"import base64,os; print(base64.b64encode(os.urandom(32)).decode())\"",
                stacklevel=2,
            )


settings = Settings()  # type: ignore[call-arg]

init_encryption(settings.ENCRYPTION_KEY)
