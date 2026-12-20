from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String  # SQLAlchemy column types
from sqlalchemy.sql import func  # Server timestamp helper
from app.db.base import Base  # Shared SQLAlchemy Base class


class PasswordResetOTP(Base):  # Stores hashed 6-digit OTPs for password recovery
    __tablename__ = "password_reset_otps"

    id = Column(Integer, primary_key=True, index=True)  # Unique OTP record ID
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)  # Owner user ID
    email = Column(String(150), nullable=False, index=True)  # User email for rate-limit lookup
    otp_hash = Column(String(255), nullable=False)  # Bcrypt-hashed 6-digit OTP (never plain text)
    expires_at = Column(DateTime(timezone=True), nullable=False)  # Expiry timestamp (10 minutes)
    is_used = Column(Boolean, default=False, nullable=False)  # Ensures OTP can only be used once
    failed_attempts = Column(Integer, default=0, nullable=False)  # Limits wrong OTP guesses
    created_at = Column(DateTime(timezone=True), server_default=func.now())  # Creation timestamp
