import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import RequestHistory


class HistoryDAO:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def create(self, user_id: str, request_data: dict) -> RequestHistory:
        record = RequestHistory(id=str(uuid.uuid4()), user_id=user_id, request_data=request_data)
        self._session.add(record)
        await self._session.commit()
        await self._session.refresh(record)
        return record

    async def update_response(self, record_id: str, response_text: str) -> None:
        result = await self._session.execute(
            select(RequestHistory).where(RequestHistory.id == record_id)
        )
        record = result.scalar_one_or_none()
        if record:
            record.response_text = response_text
            await self._session.commit()

    async def list_by_user(
        self, user_id: str, limit: int = 20, offset: int = 0
    ) -> list[RequestHistory]:
        result = await self._session.execute(
            select(RequestHistory)
            .where(RequestHistory.user_id == user_id)
            .order_by(RequestHistory.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
        return list(result.scalars().all())

    async def get_by_id(self, record_id: str, user_id: str) -> RequestHistory | None:
        result = await self._session.execute(
            select(RequestHistory).where(
                RequestHistory.id == record_id, RequestHistory.user_id == user_id
            )
        )
        return result.scalar_one_or_none()
