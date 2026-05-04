from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, status
from jose import JWTError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import bearer_scheme, get_current_user
from app.core.security import create_token, decode_token
from app.db.dao.user_dao import UserDAO
from app.db.models import User
from app.db.session import get_db
from app.schemas.auth import (
    AccessTokenResponse,
    LoginRequest,
    LogoutRequest,
    RefreshRequest,
    RegisterRequest,
    TokenPair,
    UserResponse,
)
from app.services.auth_service import AuthError, authenticate_user, register_user
from app.services.redis_client import blacklist_token, is_blacklisted

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    req: RegisterRequest,
    session: AsyncSession = Depends(get_db),
) -> UserResponse:
    dao = UserDAO(session)
    try:
        user = await register_user(dao, email=req.email, password=req.password)
    except AuthError as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e)) from e
    return UserResponse(id=user.id, email=user.email, created_at=user.created_at)


@router.post("/login", response_model=TokenPair)
async def login(
    req: LoginRequest,
    session: AsyncSession = Depends(get_db),
) -> TokenPair:
    dao = UserDAO(session)
    try:
        user = await authenticate_user(dao, email=req.email, password=req.password)
    except AuthError as e:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e)) from e

    access_token, _, _ = create_token(user.id, "access")
    refresh_token, _, _ = create_token(user.id, "refresh")
    return TokenPair(access_token=access_token, refresh_token=refresh_token)


@router.post("/refresh", response_model=AccessTokenResponse)
async def refresh(
    req: RefreshRequest,
    session: AsyncSession = Depends(get_db),
) -> AccessTokenResponse:
    try:
        payload = decode_token(req.refresh_token)
    except JWTError as e:
        raise HTTPException(status_code=401, detail="Invalid refresh token") from e

    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Wrong token type")

    jti = payload.get("jti")
    if jti and await is_blacklisted("refresh", jti):
        raise HTTPException(status_code=401, detail="Refresh token has been revoked")

    user_id = payload.get("sub")
    user = await UserDAO(session).get_by_id(user_id) if user_id else None
    if user is None:
        raise HTTPException(status_code=401, detail="User no longer exists")

    access_token, _, _ = create_token(user_id, "access")
    return AccessTokenResponse(access_token=access_token)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    req: LogoutRequest,
    current_user: User = Depends(get_current_user),
    credentials=Depends(bearer_scheme),
) -> None:
    """Blacklist both access and refresh tokens."""
    try:
        access_payload = decode_token(credentials.credentials)
        await blacklist_token(
            "access",
            access_payload["jti"],
            datetime.fromtimestamp(access_payload["exp"], tz=UTC),
        )
    except (JWTError, KeyError):
        pass

    try:
        refresh_payload = decode_token(req.refresh_token)
        is_refresh = refresh_payload.get("type") == "refresh"
        is_owner = refresh_payload.get("sub") == current_user.id
        if is_refresh and is_owner:
            await blacklist_token(
                "refresh",
                refresh_payload["jti"],
                datetime.fromtimestamp(refresh_payload["exp"], tz=UTC),
            )
    except (JWTError, KeyError):
        pass


@router.get("/me", response_model=UserResponse)
async def me(current_user: User = Depends(get_current_user)) -> UserResponse:
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        created_at=current_user.created_at,
    )
