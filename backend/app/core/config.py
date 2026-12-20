import os  # Reads environment variables
from pathlib import Path  # Handles file paths cleanly across OS
from dotenv import load_dotenv  # Loads variables from .env file
from sqlalchemy.engine import URL  # Safely builds SQLAlchemy DB URLs

BASE_DIR = Path(__file__).resolve().parents[2]  # Points to backend/ folder
load_dotenv(BASE_DIR / ".env")  # Load environment variables from backend/.env

SECRET_KEY = os.getenv("SECRET_KEY", "cureq-dev-secret-change-in-production")  # Secret key used to sign JWT tokens
ALGORITHM = "HS256"  # Signing algorithm for JWT tokens
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))  # Token validity duration


def get_database_url() -> URL:
    """Build the PostgreSQL SQLAlchemy URL from environment variables."""
    db_host = os.getenv("DB_HOST", "localhost")  # PostgreSQL host
    db_port = int(os.getenv("DB_PORT", "5432"))  # PostgreSQL port
    db_name = os.getenv("DB_NAME", "cureq_db")  # Database name
    db_user = os.getenv("DB_USER", "postgres")  # Database username
    db_password = os.getenv("DB_PASSWORD", "")  # Database password from .env

    if not db_password:
        raise ValueError(
            "DB_PASSWORD is not set. Copy .env.example to .env and enter your password."
        )

    return URL.create(
        drivername="postgresql+psycopg",  # PostgreSQL + psycopg3 driver
        username=db_user,
        password=db_password,
        host=db_host,
        port=db_port,
        database=db_name,
    )