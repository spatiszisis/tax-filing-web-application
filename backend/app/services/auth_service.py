from app.core.security import hash_password, verify_password
from app.db.dao.user_dao import UserDAO
from app.db.models import User


class AuthError(Exception):
    pass


async def register_user(dao: UserDAO, email: str, password: str) -> User:
    try:
        return await dao.create(email=email, hashed_password=hash_password(password))
    except ValueError as e:
        raise AuthError(str(e)) from e


async def authenticate_user(dao: UserDAO, email: str, password: str) -> User:
    user = await dao.get_by_email(email)
    if user is None or not verify_password(password, user.hashed_password):
        raise AuthError("Invalid credentials")
    return user
