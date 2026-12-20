from datetime import date, datetime, timedelta, timezone  # Date/time helpers for DOB and lockout
import secrets  # Cryptographically secure 6-digit OTP generation
from typing import Optional  # Allows optional profile photo upload
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status  # FastAPI tools
from pydantic import BaseModel  # Validates JSON request body for login
from sqlalchemy.orm import Session  # Database session type
from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.db.session import get_db  # Provides PostgreSQL DB session
from app.models.otp import PasswordResetOTP  # Hashed OTP table
from app.models.user import User  # User ORM model
from app.services.email_service import send_otp_email  # Sends or logs 6-digit OTP
from app.services.validation import (
    PATIENT_MIN_AGE,
    calculate_age,
    save_uploaded_document,
    validate_email_format,
    validate_strong_password,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])  # Base prefix for auth routes

MAX_FAILED_ATTEMPTS = 5  # Lock account after 5 consecutive wrong passwords
LOCKOUT_MINUTES = 15  # Temporary lockout duration in minutes


class LoginRequest(BaseModel):  # JSON body schema for /api/auth/login
    email: str  # User's registered email
    password: str  # User's plain password


def build_card_id(user: User) -> str:
    """Generate a role-based CureQ Digital ID Card number (e.g. CUREQ-PAT-0001)."""
    prefix = "DOC" if user.role == "DOCTOR" else "ADM" if user.role == "ADMIN" else "PAT"
    return f"CUREQ-{prefix}-{user.id:04d}"


@router.post("/register/patient", status_code=status.HTTP_201_CREATED)
async def register_patient(
    full_name: str = Form(...),  # Patient full name
    dob: date = Form(...),  # Date of birth (YYYY-MM-DD)
    gender: str = Form(...),  # Male, Female, or Other
    email: str = Form(...),  # Patient email
    phone: str = Form(...),  # Contact phone number
    address: str = Form(...),  # Home address
    identity_doc_type: str = Form(...),  # Citizenship or National ID
    identity_doc_number: str = Form(...),  # Document number
    password: str = Form(...),  # Plain password
    confirm_password: str = Form(...),  # Confirm password
    identity_document: UploadFile = File(...),  # Uploaded ID document file
    profile_photo: Optional[UploadFile] = File(None),  # Optional photo for Patient ID Card
    db: Session = Depends(get_db),
):
    """Register a new Patient account (status = PENDING until Admin approves)."""
    cleaned_email = validate_email_format(email)
    validate_strong_password(password, confirm_password)

    age = calculate_age(dob)
    if age < PATIENT_MIN_AGE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Patient must be at least {PATIENT_MIN_AGE} year(s) old to register.",
        )

    if db.query(User).filter(User.email == cleaned_email).first():
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    saved_doc_path = await save_uploaded_document(identity_document, "identity_docs")
    saved_photo_path = (
        await save_uploaded_document(profile_photo, "profile_photos")
        if profile_photo and profile_photo.filename
        else None
    )

    new_patient = User(
        full_name=full_name.strip(),
        email=cleaned_email,
        phone=phone.strip(),
        dob=dob,
        gender=gender.strip(),
        address=address.strip(),
        profile_photo_path=saved_photo_path,
        role="PATIENT",
        account_status="PENDING",
        is_email_verified=False,
        hashed_password=hash_password(password),
        identity_doc_type=identity_doc_type.strip(),
        identity_doc_number=identity_doc_number.strip(),
        identity_doc_path=saved_doc_path,
    )

    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)

    return {
        "message": "Patient registered successfully. Your account is pending Admin verification.",
        "user": {
            "id": new_patient.id,
            "card_id": build_card_id(new_patient),
            "full_name": new_patient.full_name,
            "email": new_patient.email,
            "age": age,
            "role": new_patient.role,
            "account_status": new_patient.account_status,
            "profile_photo_path": new_patient.profile_photo_path,
        },
    }


@router.post("/register/doctor", status_code=status.HTTP_201_CREATED)
async def register_doctor(
    full_name: str = Form(...),  # Doctor full name
    dob: date = Form(...),  # Date of birth (YYYY-MM-DD)
    gender: str = Form(...),  # Male, Female, or Other
    email: str = Form(...),  # Doctor email
    phone: str = Form(...),  # Contact phone number
    address: str = Form(...),  # Clinic or home address
    medical_qualification: str = Form(...),  # e.g. MBBS, MD
    specialization: str = Form(...),  # e.g. Cardiology, General OPD
    nmc_registration_number: str = Form(...),  # Nepal Medical Council registration number
    password: str = Form(...),  # Plain password
    confirm_password: str = Form(...),  # Confirm password
    medical_license: UploadFile = File(...),  # Uploaded medical license document
    profile_photo: Optional[UploadFile] = File(None),  # Optional photo for Doctor ID Card
    db: Session = Depends(get_db),
):
    """Register a new Doctor account (status = PENDING until Admin approves)."""
    cleaned_email = validate_email_format(email)
    validate_strong_password(password, confirm_password)
    age = calculate_age(dob)

    if db.query(User).filter(User.email == cleaned_email).first():
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    saved_license_path = await save_uploaded_document(medical_license, "medical_licenses")
    saved_photo_path = (
        await save_uploaded_document(profile_photo, "profile_photos")
        if profile_photo and profile_photo.filename
        else None
    )

    new_doctor = User(
        full_name=full_name.strip(),
        email=cleaned_email,
        phone=phone.strip(),
        dob=dob,
        gender=gender.strip(),
        address=address.strip(),
        profile_photo_path=saved_photo_path,
        role="DOCTOR",
        account_status="PENDING",
        is_email_verified=False,
        hashed_password=hash_password(password),
        medical_qualification=medical_qualification.strip(),
        specialization=specialization.strip(),
        nmc_registration_number=nmc_registration_number.strip(),
        medical_license_path=saved_license_path,
    )

    db.add(new_doctor)
    db.commit()
    db.refresh(new_doctor)

    return {
        "message": "Doctor registered successfully. Your account is pending Admin verification.",
        "user": {
            "id": new_doctor.id,
            "card_id": build_card_id(new_doctor),
            "full_name": new_doctor.full_name,
            "email": new_doctor.email,
            "age": age,
            "role": new_doctor.role,
            "specialization": new_doctor.specialization,
            "account_status": new_doctor.account_status,
            "profile_photo_path": new_doctor.profile_photo_path,
        },
    }


@router.post("/login")
def login_user(payload: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate an APPROVED user and return a JWT access token."""
    cleaned_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == cleaned_email).first()

    if not user or not user.hashed_password:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    now = datetime.now(timezone.utc)  # Current UTC time for lockout check
    if user.locked_until and user.locked_until > now:
        remaining = int((user.locked_until - now).total_seconds() // 60) + 1
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Account temporarily locked. Try again in {remaining} minute(s).",
        )

    if not verify_password(payload.password, user.hashed_password):
        user.failed_login_attempts += 1  # Increment failed attempt counter
        if user.failed_login_attempts >= MAX_FAILED_ATTEMPTS:
            user.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
            user.failed_login_attempts = 0
        db.commit()
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    user.failed_login_attempts = 0  # Reset counter on valid login
    user.locked_until = None
    db.commit()

    if user.account_status == "PENDING":
        raise HTTPException(status_code=403, detail="Your account is pending Admin approval.")

    if user.account_status == "REJECTED":
        reason = user.rejection_reason or "No reason provided."
        raise HTTPException(status_code=403, detail=f"Your account was rejected. Reason: {reason}")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Your account is inactive.")

    access_token = create_access_token(user_id=user.id, role=user.role)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "card_id": build_card_id(user),
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "specialization": user.specialization,
            "medical_qualification": user.medical_qualification,
            "account_status": user.account_status,
            "profile_photo_path": user.profile_photo_path,
        },
    }


@router.get("/me")
def get_my_profile(current_user: User = Depends(get_current_user)):
    """Return full user profile and CureQ Digital ID Card fields."""
    age = calculate_age(current_user.dob) if current_user.dob else None
    return {
        "id": current_user.id,
        "card_id": build_card_id(current_user),
        "full_name": current_user.full_name,
        "email": current_user.email,
        "phone": current_user.phone,
        "dob": str(current_user.dob) if current_user.dob else None,
        "age": age,
        "gender": current_user.gender,
        "address": current_user.address,
        "role": current_user.role,
        "account_status": current_user.account_status,
        "is_email_verified": current_user.is_email_verified,
        "profile_photo_path": current_user.profile_photo_path,
        "identity_doc_type": current_user.identity_doc_type,
        "identity_doc_number": current_user.identity_doc_number,
        "medical_qualification": current_user.medical_qualification,
        "specialization": current_user.specialization,
        "nmc_registration_number": current_user.nmc_registration_number,
    }



OTP_EXPIRE_MINUTES = 10  # OTP expires after 10 minutes
OTP_RESEND_COOLDOWN_SECONDS = 60  # Rate limit: 1 OTP request per 60 seconds
OTP_MAX_ATTEMPTS = 5  # Max wrong OTP guesses allowed per code


class ForgotPasswordRequest(BaseModel):
    email: str  # Email requesting password reset


class VerifyOtpRequest(BaseModel):
    email: str  # Account email
    otp: str  # 6-digit OTP code


class ResetPasswordRequest(BaseModel):
    email: str  # Account email
    otp: str  # Verified 6-digit OTP code
    new_password: str  # New strong password
    confirm_password: str  # Confirm new password


class ChangePasswordRequest(BaseModel):
    current_password: str  # Existing password
    new_password: str  # New strong password
    confirm_password: str  # Confirm new password


@router.post("/forgot-password")
def request_password_reset_otp(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """Generate a hashed 6-digit OTP with 10-minute expiry and 60s rate limit."""
    cleaned_email = validate_email_format(payload.email)
    generic_reply = {
        "message": "If an account exists for this email, a 6-digit OTP has been sent."
    }

    user = db.query(User).filter(User.email == cleaned_email).first()
    if not user:
        return generic_reply  # Do not expose whether email exists

    now = datetime.now(timezone.utc)
    recent_otp = (
        db.query(PasswordResetOTP)
        .filter(PasswordResetOTP.email == cleaned_email)
        .order_by(PasswordResetOTP.id.desc())
        .first()
    )
    if recent_otp and recent_otp.created_at:
        seconds_since = (now - recent_otp.created_at).total_seconds()
        if seconds_since < OTP_RESEND_COOLDOWN_SECONDS:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Please wait 60 seconds before requesting another OTP.",
            )

    # Invalidate any older unused OTPs for this user
    db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.id,
        PasswordResetOTP.is_used == False,  # noqa: E712
    ).update({"is_used": True})

    otp_code = f"{secrets.randbelow(900000) + 100000}"  # Secure random 6-digit string
    otp_record = PasswordResetOTP(
        user_id=user.id,
        email=cleaned_email,
        otp_hash=hash_password(otp_code),  # Store bcrypt-hashed OTP only
        expires_at=now + timedelta(minutes=OTP_EXPIRE_MINUTES),
        is_used=False,
    )
    db.add(otp_record)
    db.commit()

    send_otp_email(cleaned_email, otp_code)
    return generic_reply


def _get_valid_otp_record(email: str, otp: str, db: Session) -> PasswordResetOTP:
    """Internal helper to validate an unused, unexpired 6-digit OTP."""
    cleaned_email = email.strip().lower()
    now = datetime.now(timezone.utc)

    record = (
        db.query(PasswordResetOTP)
        .filter(
            PasswordResetOTP.email == cleaned_email,
            PasswordResetOTP.is_used == False,  # noqa: E712
        )
        .order_by(PasswordResetOTP.id.desc())
        .first()
    )

    if not record or record.expires_at < now:
        raise HTTPException(status_code=400, detail="OTP is invalid or has expired.")

    if record.failed_attempts >= OTP_MAX_ATTEMPTS:
        record.is_used = True
        db.commit()
        raise HTTPException(status_code=400, detail="Too many failed OTP attempts. Please request a new OTP.")

    if not verify_password(otp.strip(), record.otp_hash):
        record.failed_attempts += 1
        db.commit()
        raise HTTPException(status_code=400, detail="Invalid 6-digit OTP code.")

    return record


@router.post("/verify-otp")
def verify_reset_otp(payload: VerifyOtpRequest, db: Session = Depends(get_db)):
    """Verify whether the entered 6-digit OTP is valid before allowing password reset."""
    _get_valid_otp_record(payload.email, payload.otp, db)
    return {"message": "OTP verified successfully. You may now set a new password."}


@router.post("/reset-password")
def reset_password_with_otp(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    """Reset user's password after verifying OTP (never auto-approves PENDING accounts)."""
    validate_strong_password(payload.new_password, payload.confirm_password)
    record = _get_valid_otp_record(payload.email, payload.otp, db)

    user = db.query(User).filter(User.id == record.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User account not found.")

    user.hashed_password = hash_password(payload.new_password)
    user.failed_login_attempts = 0
    user.locked_until = None
    record.is_used = True  # Mark OTP as used so it cannot be reused
    db.commit()

    return {"message": "Password reset successfully. You can now log in with your new password."}


@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allow an authenticated user to change their password."""
    if not current_user.hashed_password or not verify_password(
        payload.current_password, current_user.hashed_password
    ):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")

    validate_strong_password(payload.new_password, payload.confirm_password)
    current_user.hashed_password = hash_password(payload.new_password)
    db.commit()

    return {"message": "Password changed successfully."}
