"""Document parsing port."""

from typing import Any, Protocol


class DocumentParserPort(Protocol):
    name: str

    async def execute(self, *, file_path: str, **kwargs: Any):
        ...

