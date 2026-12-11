"""Domain errors.

Services raise these instead of building HTTP responses, so business rules stay
independent of the web layer. A single exception handler maps them to JSON.
"""


class DomainError(Exception):
    """A business rule was broken. Maps to 400 by default."""

    status_code = 400

    def __init__(self, message: str) -> None:
        self.message = message
        super().__init__(message)


class UnauthorizedError(DomainError):
    """Missing, invalid or expired credentials."""

    status_code = 401


class ForbiddenError(DomainError):
    """Authenticated, but not allowed to do this."""

    status_code = 403


class NotFoundError(DomainError):
    """The requested resource does not exist."""

    status_code = 404


class ConflictError(DomainError):
    """The request clashes with the current state of the resource."""

    status_code = 409
