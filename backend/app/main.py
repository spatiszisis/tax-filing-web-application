from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1 import auth, history, tax
from app.core.config import get_settings
from app.services.redis_client import get_redis


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Touch Redis so we fail fast if it's misconfigured
    try:
        await get_redis().ping()
    except Exception as e:
        print(f"⚠️  Redis ping failed at startup: {e}")
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.app_name, version="0.1.0", lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(auth.router, prefix="/api/v1")
    app.include_router(tax.router, prefix="/api/v1")
    app.include_router(history.router, prefix="/api/v1")

    @app.get("/health", tags=["health"])
    async def health() -> dict:
        return {"status": "ok"}

    return app


app = create_app()
