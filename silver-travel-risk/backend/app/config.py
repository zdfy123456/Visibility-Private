"""应用配置 — 从环境变量加载."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str
    REDIS_URL: str = "redis://localhost:6379/0"

    DASHSCOPE_API_KEY: str = ""
    DASHSCOPE_MODEL: str = "qwen-plus"

    JWT_SECRET: str = ""
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440

    ENCRYPTION_KEY: str = ""
    MAX_FILE_SIZE_MB: int = 10
    RATE_LIMIT_PER_MINUTE: int = 10

    CORS_ORIGINS: list[str] = ["http://localhost:3000"]

    # ---- 超时配置 ----
    LLM_TIMEOUT_SECONDS: int = 30
    PARSE_TIMEOUT_SECONDS: int = 60
    PIPELINE_TIMEOUT_SECONDS: int = 120

    # ---- LLM 并发控制 ----
    MAX_CONCURRENT_LLM_CALLS: int = 5

    # ---- 调试 ----
    DEBUG: bool = False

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
            import warnings
            warnings.warn(
                "ENCRYPTION_KEY 未配置 — 健康数据将明文存储。"
                "生产环境必须设置 Base64 编码的 32 字节密钥。"
                "生成方式: python -c \"import base64,os; print(base64.b64encode(os.urandom(32)).decode())\""
            )


settings = Settings()

# 加密层初始化 (必须在 settings 创建之后)
from app.core.encryption import init_encryption

init_encryption(settings.ENCRYPTION_KEY)
