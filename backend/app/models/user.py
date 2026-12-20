from sqlalchemy import Boolean, Column, Date, DateTime, Integer, String  # SQLAlchemy column types
from sqlalchemy.sql import func  # Provides database server timestamp func.now()
from app.db.base import Base  # Common Base class for all database models


class User(Base):  # Maps this Python class to the "users" table in PostgreSQL
    __tablename__ = "users"  # Exact table name in cureq_db

    id = Column(Integer, primary_key=True, index=True)  # Unique auto-incrementing user ID
    full_name = Column(String(120), nullable=False)  # User's full name (required)
    email = Column(String(150), unique=True, index=True, nullable=False)  # Unique login email
    phone = Column(String(30), nullable=True)  # Contact phone number
    dob = Column(Date, nullable=True)  # Date of birth for age calculation
    gender = Column(String(20), nullable=True)  # Male, Female, or Other
    address = Column(String(255), nullable=True)  # Home or clinic address
    profile_photo_path = Column(String(255), nullable=True)  # User photo displayed on CureQ ID Card

    role = Column(String(20), nullable=False, default="PATIENT")  # PATIENT, DOCTOR, or ADMIN
    account_status = Column(String(20), nullable=False, default="PENDING")  # PENDING, APPROVED, or REJECTED
    rejection_reason = Column(String(500), nullable=True)  # Reason saved if Admin rejects registration
    is_email_verified = Column(Boolean, default=False, nullable=False)  # Tracks email verification status

    hashed_password = Column(String(255), nullable=True)  # Securely hashed password (never plain text)
    google_id = Column(String(255), unique=True, nullable=True)  # Google OAuth subject ID if linked

    # Patient identity verification fields
    identity_doc_type = Column(String(50), nullable=True)  # e.g. Citizenship or National ID
    identity_doc_number = Column(String(100), nullable=True)  # Citizenship / National ID number
    identity_doc_path = Column(String(255), nullable=True)  # Stored file path of uploaded ID document

    # Doctor professional verification fields
    medical_qualification = Column(String(150), nullable=True)  # e.g. MBBS, MD
    specialization = Column(String(100), nullable=True)  # e.g. Cardiology, General OPD
    nmc_registration_number = Column(String(100), nullable=True)  # Nepal Medical Council number
    medical_license_path = Column(String(255), nullable=True)  # Stored file path of medical license

    # Security and audit fields
    failed_login_attempts = Column(Integer, default=0, nullable=False)  # Counts consecutive failed logins
    locked_until = Column(DateTime(timezone=True), nullable=True)  # Temporary lockout expiry time
    is_active = Column(Boolean, default=True, nullable=False)  # Allows Admin to deactivate an account
    created_at = Column(DateTime(timezone=True), server_default=func.now())  # Account creation time
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())  # Last update time