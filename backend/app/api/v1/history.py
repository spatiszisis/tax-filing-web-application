from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.db.dao.history_dao import HistoryDAO
from app.db.models import User
from app.db.session import get_db
from app.schemas.history import HistoryItemResponse

router = APIRouter(prefix="/history", tags=["history"])


@router.get("", response_model=list[HistoryItemResponse])
async def list_history(
    limit: int = 20,
    offset: int = 0,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db),
) -> list[HistoryItemResponse]:
    dao = HistoryDAO(session)
    records = await dao.list_by_user(current_user.id, limit=limit, offset=offset)
    return [HistoryItemResponse.model_validate(r) for r in records]


@router.get("/{history_id}", response_model=HistoryItemResponse)
async def get_history_item(
    history_id: str,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db),
) -> HistoryItemResponse:
    dao = HistoryDAO(session)
    record = await dao.get_by_id(history_id, current_user.id)
    if record is None:
        raise HTTPException(status_code=404, detail="Not found")
    return HistoryItemResponse.model_validate(record)
