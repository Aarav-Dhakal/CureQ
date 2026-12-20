from sqlalchemy.orm import DeclarativeBase# importimg the patrent calss of sqlalchemy models


class Base(DeclarativeBase):#every model will inherit from this base class (User, Appointment, Prescription, etc.) and will be mapped to the database tables
    """Base class that all SQLAlchemy database models will inherit from."""
    pass # we dont need extra code in base class, so we use pass to indicate that it is an empty class.