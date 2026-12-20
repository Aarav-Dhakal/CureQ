from app.models.user import User  # Register User model so Alembic can detect it

__all__ = ["User"]  # Publicly exported models from this package