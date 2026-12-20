from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String  # SQLAlchemy column types
from sqlalchemy.sql import func  # Server timestamp helper
from app.db.base import Base  # Shared SQLAlchemy Base class


class Appointment(Base):  # Maps to the "appointments" table in PostgreSQL
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)  # Unique appointment ID
    token_number = Column(String(20), nullable=False)  # Digital queue token (e.g. C-01)
    patient_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)  # Patient user ID
    patient_name = Column(String(120), nullable=False)  # Patient name snapshot
    doctor_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)  # Assigned doctor user ID
    doctor_name = Column(String(120), nullable=False)  # Doctor name
    department = Column(String(80), nullable=False)  # OPD department name
    appointment_date = Column(String(20), nullable=False)  # Appointment date (YYYY-MM-DD)
    time_slot = Column(String(20), nullable=False)  # Time slot (e.g. 10:00 AM)
    status = Column(String(30), nullable=False, default="Upcoming")  # Upcoming, Waiting, Called, Completed, Cancelled, Absent
    is_elderly_priority = Column(Boolean, default=False, nullable=False)  # True when patient age >= 60
    created_at = Column(DateTime(timezone=True), server_default=func.now())  # Booking timestamp
