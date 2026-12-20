from pathlib import Path  # Resolves uploaded document path safely
from typing import Optional  # Optional query filters
from fastapi import APIRouter, Depends, HTTPException, Query, status  # FastAPI routing & query tools
from fastapi.responses import FileResponse  # Sends uploaded ID/license files to Admin
from pydantic import BaseModel  # Validates reject reason payload
from sqlalchemy.orm import Session  # Database session type
from app.core.security import get_current_user  # Decodes Bearer JWT token
from app.db.session import get_db  # Provides PostgreSQL DB session
from app.models.user import User  # User ORM model
from app.routers.auth import build_card_id  # Generates CUREQ-PAT/DOC card ID
from app.services.validation import calculate_age  # Computes exact age from DOB

router = APIRouter(prefix="/api/admin", tags=["Admin Verification"])  # Admin-only endpoints
BACKEND_ROOT = Path(__file__).resolve().parents[2]  # Points to backend/ directory


class RejectRequest(BaseModel):  # Body required when Admin rejects a registration
    reason: str  # Clear rejection reason saved to database


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Allow only APPROVED ADMIN users to access admin endpoints."""
    if current_user.role != "ADMIN" or current_user.account_status != "APPROVED":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required.",
        )
    return current_user


def serialize_user_for_admin(user: User) -> dict:
    """Format user details, calculated age, and document availability for Admin review."""
    age = calculate_age(user.dob) if user.dob else None
    return {
        "id": user.id,
        "card_id": build_card_id(user),
        "full_name": user.full_name,
        "email": user.email,
        "phone": user.phone,
        "dob": str(user.dob) if user.dob else None,
        "age": age,
        "gender": user.gender,
        "address": user.address,
        "role": user.role,
        "account_status": user.account_status,
        "rejection_reason": user.rejection_reason,
        "profile_photo_path": user.profile_photo_path,
        "identity_doc_type": user.identity_doc_type,
        "identity_doc_number": user.identity_doc_number,
        "has_identity_doc": bool(user.identity_doc_path),
        "medical_qualification": user.medical_qualification,
        "specialization": user.specialization,
        "nmc_registration_number": user.nmc_registration_number,
        "has_medical_license": bool(user.medical_license_path),
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }


@router.get("/registrations")
def list_registrations(
    account_status: Optional[str] = Query(None, description="PENDING, APPROVED, or REJECTED"),
    role: Optional[str] = Query(None, description="PATIENT or DOCTOR"),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """List Patient and Doctor registrations filtered by status and/or role."""
    query = db.query(User).filter(User.role.in_(["PATIENT", "DOCTOR"]))

    if account_status:
        query = query.filter(User.account_status == account_status.upper())
    if role:
        query = query.filter(User.role == role.upper())

    users = query.order_by(User.created_at.desc()).all()
    return {"count": len(users), "registrations": [serialize_user_for_admin(u) for u in users]}


@router.post("/registrations/{user_id}/approve")
def approve_registration(
    user_id: int,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Approve a Patient or Doctor account so they can log in."""
    user = db.query(User).filter(User.id == user_id, User.role != "ADMIN").first()
    if not user:
        raise HTTPException(status_code=404, detail="Registration not found.")

    user.account_status = "APPROVED"
    user.rejection_reason = None
    db.commit()
    db.refresh(user)
    return {"message": f"{user.role} account approved.", "user": serialize_user_for_admin(user)}


@router.post("/registrations/{user_id}/reject")
def reject_registration(
    user_id: int,
    payload: RejectRequest,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Reject a Patient or Doctor registration with a required reason."""
    reason = payload.reason.strip()
    if len(reason) < 3:
        raise HTTPException(status_code=400, detail="Please provide a clear rejection reason.")

    user = db.query(User).filter(User.id == user_id, User.role != "ADMIN").first()
    if not user:
        raise HTTPException(status_code=404, detail="Registration not found.")

    user.account_status = "REJECTED"
    user.rejection_reason = reason
    db.commit()
    db.refresh(user)
    return {"message": f"{user.role} account rejected.", "user": serialize_user_for_admin(user)}


@router.get("/registrations/{user_id}/document")
def view_submitted_document(
    user_id: int,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Securely serve a Patient's ID card or Doctor's medical license to Admin only."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    rel_path = user.identity_doc_path if user.role == "PATIENT" else user.medical_license_path
    if not rel_path:
        raise HTTPException(status_code=404, detail="No verification document uploaded.")

    full_path = (BACKEND_ROOT / rel_path).resolve()
    if not full_path.exists():
        raise HTTPException(status_code=404, detail="Document file not found on server.")

    return FileResponse(full_path)
