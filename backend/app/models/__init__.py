from app.models.appointment import Appointment  # Register Appointment table for Alembic
from app.models.otp import PasswordResetOTP  # Register OTP table for Alembic
from app.models.user import User  # Register User table for Alembic

__all__ = ["User", "PasswordResetOTP", "Appointment"]
