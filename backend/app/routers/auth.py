"""Authentication endpoints."""
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..deps import get_db
from ..errors import ConflictError
from ..models import ROLE_USER, User
from ..schemas import RegisterRequest, TokenResponse, UserOut
from ..security import create_access_token, hash_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse, status_code=201)
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> TokenResponse:
    """Create an account and return a token so the user is signed in at once."""
    if db.scalar(select(User).where(User.email == payload.email)) is not None:
        raise ConflictError("An account with this email already exists")

    user = User(
        email=payload.email,
        full_name=payload.full_name,
        password_hash=hash_password(payload.password),
        role=ROLE_USER,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:  # two requests raced for the same email
        db.rollback()
        raise ConflictError("An account with this email already exists") from None
    db.refresh(user)
    return TokenResponse(access_token=create_access_token(user.id), user=UserOut.model_validate(user))
