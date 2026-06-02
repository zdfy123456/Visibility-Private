"""重试机制 — 基于 tenacity 指数退避."""

from tenacity import (
    retry,
    retry_if_exception,
    stop_after_attempt,
    wait_exponential,
)

from app.core.logging import get_logger

logger = get_logger(__name__)

RETRYABLE_EXCEPTIONS = (
    ConnectionError,
    TimeoutError,
    OSError,
)


def is_retryable(exception: BaseException) -> bool:
    """判断异常是否可重试.

    Retryable: 网络/超时/限流类错误.
    Non-retryable: 参数校验/文件不存在/权限错误.
    """
    try:
        from openai import APIConnectionError, APITimeoutError, RateLimitError

        if isinstance(exception, RateLimitError | APIConnectionError | APITimeoutError):
            return True
    except ImportError:
        pass

    if isinstance(exception, RETRYABLE_EXCEPTIONS):
        return True
    return False


def async_retry(
    max_attempts: int = 3,
    min_wait: float = 1.0,
    max_wait: float = 10.0,
):
    """异步重试装饰器工厂 — 指数退避.

    Args:
        max_attempts: 最大重试次数 (含首次).
        min_wait: 最小等待秒数.
        max_wait: 最大等待秒数.
    """
    def _log_before_sleep(retry_state) -> None:
        next_action = retry_state.next_action
        logger.warning(
            "retry_attempt",
            attempt=retry_state.attempt_number,
            next_wait=next_action.sleep if next_action is not None else None,
        )

    return retry(
        stop=stop_after_attempt(max_attempts),
        wait=wait_exponential(multiplier=1, min=min_wait, max=max_wait),
        retry=retry_if_exception(is_retryable),
        reraise=True,
        before_sleep=_log_before_sleep,
    )
