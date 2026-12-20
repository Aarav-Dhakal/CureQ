from typing import Optional  # Optional doctor_id
from fastapi import APIRouter, Depends, HTTPException, status  # FastAPI route tools
from pydantic import BaseModel  # Request body validation
from sqlalchemy.orm import Session  # Database session type
from app.core.security import get_current_user  # Decodes Bearer JWT token
from app.db.session import get_db  # PostgreSQL DB session
from app.models.appointment import Appointment  # Appointment ORM model
from app.models.user import User  # User ORM model
from app.services.validation import calculate_age  # Checks age for 60+ elderly priority

router = APIRouter(prefix="/api", tags=["Dashboards & Appointments"])  # Dashboard and booking routes


class AppointmentCreateRequest(BaseModel):  # Body for booking a new appointment
    department: str  # OPD department name
    doctor_id: Optional[int] = None  # Selected approved doctor ID (if available)
    doctor_name: str  # Doctor full name
    appointment_date: str  # Preferred date (YYYY-MM-DD)
    time_slot: str  # Preferred time slot


class AppointmentStatusRequest(BaseModel):  # Body for updating queue/appointment status
    status: str  # Upcoming, Waiting, Called, Completed, Cancelled, Absent


def require_role(user: User, role: str):
    """Ensure only an APPROVED user with the required role can access this endpoint."""
    if user.role != role or user.account_status != "APPROVED":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Access restricted to approved {role} accounts.",
        )


def serialize_appointment(item: Appointment) -> dict:
    """Convert Appointment ORM object to clean JSON dictionary."""
    return {
        "id": item.id,
        "token_number": item.token_number,
        "patient_id": item.patient_id,
        "patient_name": item.patient_name,
        "doctor_id": item.doctor_id,
        "doctor_name": item.doctor_name,
        "department": item.department,
        "appointment_date": item.appointment_date,
        "time_slot": item.time_slot,
        "status": item.status,
        "is_elderly_priority": item.is_elderly_priority,
    }


@router.get("/dashboard/patient")
def get_patient_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return patient appointment stats, live queue info, history, and approved doctors."""
    require_role(current_user, "PATIENT")

    appointments = (
        db.query(Appointment)
        .filter(Appointment.patient_id == current_user.id)
        .order_by(Appointment.id.desc())
        .all()
    )

    total = len(appointments)
    upcoming = sum(1 for a in appointments if a.status in ("Upcoming", "Waiting", "Called"))
    completed = sum(1 for a in appointments if a.status == "Completed")
    cancelled = sum(1 for a in appointments if a.status in ("Cancelled", "Absent"))

    active = next((a for a in appointments if a.status in ("Upcoming", "Waiting", "Called")), None)
    patients_ahead = 0
    if active:
        patients_ahead = (
            db.query(Appointment)
            .filter(
                Appointment.department == active.department,
                Appointment.status.in_(["Upcoming", "Waiting"]),
                Appointment.id < active.id,
            )
            .count()
        )

    approved_doctors = (
        db.query(User)
        .filter(User.role == "DOCTOR", User.account_status == "APPROVED", User.is_active == True)  # noqa: E712
        .order_by(User.full_name.asc())
        .all()
    )

    return {
        "stats": {
            "total_appointments": total,
            "upcoming_appointments": upcoming,
            "completed_appointments": completed,
            "cancelled_appointments": cancelled,
        },
        "active_queue": {
            "token_number": active.token_number if active else "None",
            "department": active.department if active else "-",
            "doctor_name": active.doctor_name if active else "-",
            "status": active.status if active else "No Active Queue",
            "patients_ahead": patients_ahead,
            "estimated_wait_minutes": patients_ahead * 8 if active else 0,
        },
        "appointments": [serialize_appointment(a) for a in appointments],
        "doctors": [
            {
                "id": doc.id,
                "full_name": doc.full_name,
                "specialization": doc.specialization or "General OPD",
                "medical_qualification": doc.medical_qualification or "",
            }
            for doc in approved_doctors
        ],
    }


@router.post("/appointments", status_code=status.HTTP_201_CREATED)
def book_appointment(
    payload: AppointmentCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new OPD appointment and generate a digital queue token."""
    require_role(current_user, "PATIENT")

    if not payload.appointment_date.strip() or not payload.department.strip():
        raise HTTPException(status_code=400, detail="Department and appointment date are required.")

    count = db.query(Appointment).count()
    prefix = payload.department.strip()[0].upper()
    token_number = f"{prefix}-{count + 1:02d}"  # e.g. C-01, G-02

    age = calculate_age(current_user.dob) if current_user.dob else 0
    is_elderly = age >= 60  # Automatic 60+ elderly priority flag

    new_item = Appointment(
        token_number=token_number,
        patient_id=current_user.id,
        patient_name=current_user.full_name,
        doctor_id=payload.doctor_id,
        doctor_name=payload.doctor_name.strip(),
        department=payload.department.strip(),
        appointment_date=payload.appointment_date.strip(),
        time_slot=payload.time_slot.strip(),
        status="Upcoming",
        is_elderly_priority=is_elderly,
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return {"message": f"Appointment booked! Token: {token_number}", "appointment": serialize_appointment(new_item)}


@router.patch("/appointments/{appointment_id}/cancel")
def cancel_own_appointment(
    appointment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allow a patient to cancel their own upcoming appointment."""
    require_role(current_user, "PATIENT")

    item = (
        db.query(Appointment)
        .filter(Appointment.id == appointment_id, Appointment.patient_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Appointment not found.")

    item.status = "Cancelled"
    db.commit()
    return {"message": "Appointment cancelled.", "appointment": serialize_appointment(item)}


@router.get("/dashboard/doctor")
def get_doctor_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return doctor's assigned appointments and queue statistics."""
    require_role(current_user, "DOCTOR")

    appointments = (
        db.query(Appointment)
        .filter(
            (Appointment.doctor_id == current_user.id)
            | (Appointment.doctor_name == current_user.full_name)
        )
        .order_by(Appointment.id.asc())
        .all()
    )

    waiting = sum(1 for a in appointments if a.status in ("Upcoming", "Waiting", "Called"))
    completed = sum(1 for a in appointments if a.status == "Completed")
    cancelled = sum(1 for a in appointments if a.status in ("Cancelled", "Absent"))

    return {
        "stats": {
            "today_appointments": len(appointments),
            "assigned_patients": len(appointments),
            "waiting_in_queue": waiting,
            "completed_today": completed,
            "cancelled_today": cancelled,
        },
        "appointments": [serialize_appointment(a) for a in appointments],
    }


@router.patch("/appointments/{appointment_id}/status")
def update_appointment_status(
    appointment_id: int,
    payload: AppointmentStatusRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allow Doctor or Admin to update a patient's queue/appointment status."""
    if current_user.role not in ("DOCTOR", "ADMIN") or current_user.account_status != "APPROVED":
        raise HTTPException(status_code=403, detail="Only approved doctors or admins can update status.")

    allowed = {"Upcoming", "Waiting", "Called", "Completed", "Cancelled", "Absent"}
    if payload.status not in allowed:
        raise HTTPException(status_code=400, detail="Invalid appointment status.")

    item = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Appointment not found.")

    item.status = payload.status
    db.commit()
    db.refresh(item)
    return {"message": f"Status updated to {item.status}.", "appointment": serialize_appointment(item)}


@router.get("/dashboard/admin")
def get_admin_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return hospital-wide counts and recent appointments for Admin Dashboard."""
    require_role(current_user, "ADMIN")

    total_patients = db.query(User).filter(User.role == "PATIENT").count()
    total_doctors = db.query(User).filter(User.role == "DOCTOR").count()
    pending_verifications = (
        db.query(User)
        .filter(User.role.in_(["PATIENT", "DOCTOR"]), User.account_status == "PENDING")
        .count()
    )
    appointments = db.query(Appointment).order_by(Appointment.id.desc()).all()

    completed = sum(1 for a in appointments if a.status == "Completed")
    upcoming = sum(1 for a in appointments if a.status in ("Upcoming", "Waiting", "Called"))
    cancelled = sum(1 for a in appointments if a.status in ("Cancelled", "Absent"))

    return {
        "stats": {
            "total_patients": total_patients,
            "total_doctors": total_doctors,
            "total_appointments": len(appointments),
            "pending_verifications": pending_verifications,
            "upcoming_appointments": upcoming,
            "completed_appointments": completed,
            "cancelled_appointments": cancelled,
        },
        "appointments": [serialize_appointment(a) for a in appointments],
    }
