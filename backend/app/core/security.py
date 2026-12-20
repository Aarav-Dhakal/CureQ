from datetime import datetime, timedelta, timezone  # Handles JWT token expiration time
import bcrypt  # Secure password hashing library
import jwt  # Creates and verifies JSON Web Tokens (JWT)
from fastapi import Depends, HTTPException, status  # FastAPI dependency and error tools
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer  # Reads Bearer token from headers
from sqlalchemy.orm import Session  # SQLAlchemy DB session type
from app.core.config import ACCESS_TOKEN_EXPIRE_MINUTES, ALGORITHM, SECRET_KEY  # JWT settings
from app.db.session import get_db  # Provides DB session per request
from app.models.user import User  # User ORM model

bearer_scheme = HTTPBearer()  # Expects "Authorization: Bearer <token>" header


def hash_password(plain_password: str) -> str:
    """Hash a plain-text password using bcrypt with a random salt."""
    password_bytes = plain_password.encode("utf-8")  # Convert string to bytes
    salt = bcrypt.gensalt()  # Generate a unique random salt
    hashed = bcrypt.hashpw(password_bytes, salt)  # Hash password with salt
    return hashed.decode("utf-8")  # Store as UTF-8 string in PostgreSQL


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain-text password against the stored bcrypt hash."""
    return bcrypt.checkpw(
        plain_password.encode("utf-8"),  # Entered password in bytes
        hashed_password.encode("utf-8"),  # Stored hash in bytes
    )


def create_access_token(user_id: int, role: str) -> str:
    """Create a signed JWT access token containing user ID and role."""
    expire_at = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )  # Token expiry timestamp
    payload = {
        "sub": str(user_id),  # Subject: user's unique ID
        "role": role,  # User role: PATIENT, DOCTOR, or ADMIN
        "exp": expire_at,  # Expiration time
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)  # Sign and return JWT string


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Decode Bearer JWT token and return the authenticated User from PostgreSQL."""
    token = credentials.credentials  # Extract raw JWT string from Authorization header
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])  # Verify signature & expiry
        user_id = int(payload.get("sub", 0))  # Extract user ID
    except (jwt.PyJWTError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
        )

    user = db.query(User).filter(User.id == user_id).first()  # Look up user in database
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found or inactive.",
        )
    return user