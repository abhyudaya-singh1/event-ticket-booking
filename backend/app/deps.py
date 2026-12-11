"""Shared FastAPI dependencies."""
from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from .errors import ForbiddenError, UnauthorizedError
from .models import ROLE_ADMIN, User
from .security import decode_access_token

bearer_scheme = HTTPBearer(auto_error=False, description="JWT access token")


def get_db(request: Request):
    """Yield a session from the application's session factory."""
    session = request.app.state.session_factory()
    try:
        yield session
    finally:
        session.close()


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Resolve the signed-in user from the bearer token."""
    if credentials is None or not credentials.credentials:
        raise UnauthorizedError("Authentication required")
    user_id = decode_access_token(credentials.credentials)
    if user_id is None:
        raise UnauthorizedError("Invalid or expired token")
    user = db.get(User, user_id)
    if user is None:
        raise UnauthorizedError("Invalid or expired token")
    return user


def require_admin(user: User = Depends(get_current_user)) -> User:
    """Allow only administrators through."""
    if user.role != ROLE_ADMIN:
        raise ForbiddenError("Admin privileges required")
    return user
