from datetime import datetime

from pydantic import BaseModel


class HistoryItemResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: str
    created_at: datetime
    request_data: dict
    response_text: str | None
