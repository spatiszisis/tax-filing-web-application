from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.db.dao.history_dao import HistoryDAO
from app.db.models import User
from app.db.session import get_db
from app.schemas.tax import TaxAdviceRequest
from app.services.ai_service import stream_tax_advice

router = APIRouter(prefix="/tax", tags=["tax"])


@router.post("/advice")
async def advice(
    req: TaxAdviceRequest,
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_db),
) -> StreamingResponse:
    """Stream AI-generated tax advice as plain text and persist to history."""
    dao = HistoryDAO(session)

    async def generate_and_save():
        record = await dao.create(current_user.id, req.model_dump())
        chunks: list[str] = []
        async for chunk in stream_tax_advice(req):
            chunks.append(chunk)
            yield chunk
        await dao.update_response(record.id, "".join(chunks))

    return StreamingResponse(
        generate_and_save(),
        media_type="text/plain; charset=utf-8",
        headers={"X-Accel-Buffering": "no", "Cache-Control": "no-cache"},
    )
