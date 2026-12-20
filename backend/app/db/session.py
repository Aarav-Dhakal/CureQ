from sqlalchemy import create_engine# connection engine makeing tool with postegresql driver
from sqlalchemy.orm import sessionmaker # workspace making factroy 
from app.core.config import get_database_url # brings the database url from config.py to make connection with database

engine = create_engine(
    get_database_url(),# postfresql connection url from .env 
    pool_pre_ping=True, #checks idf connection is alive or not befor sending query
)

SessionLocal = sessionmaker(
    autocommit=False, 
    autoflush=False,
    bind=engine,
)


def get_db():
    """Provide a database session for each API request and close it afterwards."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()