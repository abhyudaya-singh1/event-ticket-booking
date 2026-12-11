"""Request and response models."""
import re
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator

from .timeutils import ensure_utc_naive, to_utc_iso

PASSWORD_MIN_LENGTH = 8
_EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$")


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    role: str
    created_at: datetime

    @field_serializer("created_at")
    def _serialise_created_at(self, value: datetime) -> str:
        return to_utc_iso(value)


class RegisterRequest(BaseModel):
    email: str
    password: str = Field(min_length=PASSWORD_MIN_LENGTH, max_length=128)
    full_name: str = Field(default="", max_length=255)

    @field_validator("email")
    @classmethod
    def _validate_email(cls, value: str) -> str:
        normalised = value.strip().lower()
        if not _EMAIL_PATTERN.match(normalised):
            raise ValueError("Enter a valid email address")
        return normalised

    @field_validator("full_name")
    @classmethod
    def _trim_name(cls, value: str) -> str:
        return value.strip()


class LoginRequest(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def _normalise_email(cls, value: str) -> str:
        return value.strip().lower()


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class EventCreate(BaseModel):
    """Body for creating an event (admin only)."""

    code: str = Field(min_length=2, max_length=40)
    name: str = Field(min_length=1, max_length=200)
    venue: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=50)
    starts_at: datetime
    ticket_price: int = Field(ge=0, le=1_000_000)
    seats_available: int = Field(ge=0, le=1_000_000)

    @field_validator("code")
    @classmethod
    def _normalise_code(cls, value: str) -> str:
        # Codes are stored upper case so "evt-1" and "EVT-1" cannot both exist.
        return value.strip().upper()

    @field_validator("name", "venue")
    @classmethod
    def _trim(cls, value: str) -> str:
        return value.strip()

    @field_validator("category")
    @classmethod
    def _normalise_category(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("starts_at")
    @classmethod
    def _to_utc(cls, value: datetime) -> datetime:
        return ensure_utc_naive(value)


class EventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    ticket_price: int
    seats_available: int
    created_at: datetime
    updated_at: datetime

    @field_serializer("starts_at", "created_at", "updated_at")
    def _serialise_times(self, value: datetime) -> str:
        return to_utc_iso(value)


class BookingCreate(BaseModel):
    """Body for booking tickets."""

    tickets: int = Field(ge=1, le=10_000, description="Whole number of tickets")


class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event: EventOut
    tickets: int
    unit_price: int
    total_price: int
    booked_at: datetime
    status: str
    cancelled_at: datetime | None = None

    @field_serializer("booked_at")
    def _serialise_booked_at(self, value: datetime) -> str:
        return to_utc_iso(value)

    @field_serializer("cancelled_at")
    def _serialise_cancelled_at(self, value: datetime | None) -> str | None:
        return to_utc_iso(value) if value is not None else None


class AddSeatsRequest(BaseModel):
    """Body for adding seats to an event."""

    seats: int = Field(ge=1, le=100_000, description="Whole number of seats to add")
