from logging.config import fileConfig  # Loads logging settings from alembic.ini

from alembic import context  # Alembic runtime context
from sqlalchemy import create_engine, pool  # Creates DB engine for migrations

from app.core.config import get_database_url  # Loads PostgreSQL URL from .env
from app.db.base import Base  # Imports Base metadata so Alembic sees our models
import app.models  # noqa: F401 - Ensures SQLAlchemy loads all models into Base.metadata

config = context.config  # Accesses alembic.ini configuration

if config.config_file_name is not None:  # Set up Python logging if config file exists
    fileConfig(config.config_file_name)

target_metadata = Base.metadata  # Tells Alembic which SQLAlchemy tables to track


def run_migrations_offline() -> None:
    """Generate SQL migration scripts without opening a live DB connection."""
    url = get_database_url().render_as_string(hide_password=False)  # Full DB URL string
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Connect to PostgreSQL and apply migrations directly."""
    connectable = create_engine(
        get_database_url(),  # Uses our .env PostgreSQL credentials
        poolclass=pool.NullPool,  # Avoids keeping idle connections open during migrations
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():  # Check whether Alembic is running offline or online
    run_migrations_offline()
else:
    run_migrations_online()