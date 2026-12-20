from datetime import date  # Used to compare DOB against today's date
from pathlib import Path  # Handles upload folder and file paths
import re  # Regular expressions for email and strong password checks
import uuid  # Generates unique random filenames so uploads never collide
from fastapi import HTTPException, UploadFile, status  # FastAPI upload and error tools

UPLOAD_ROOT = Path(__file__).resolve().parents[2] / "uploads"  # Points to backend/uploads/
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".pdf"}  # Permitted document file types
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB maximum upload size
PATIENT_MIN_AGE = 1  # Configurable minimum age policy for patients (1+ years)


def calculate_age(dob: date) -> int:
    """Calculate exact age in full years from date of birth."""
    today = date.today()  # Current system date
    if dob > today:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Date of birth cannot be in the future.",
        )
    # Subtract 1 if the user's birthday has not occurred yet this year
    age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
    return age


def validate_email_format(email: str) -> str:
    """Clean and validate an email address."""
    cleaned = email.strip().lower()  # Remove extra spaces and lowercase email
    if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", cleaned):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a valid email address.",
        )
    return cleaned


def validate_strong_password(password: str, confirm_password: str) -> None:
    """Enforce strong 8-character password policy and confirmation match."""
    if password != confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password and confirm password do not match.",
        )
    if len(password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters long.")
    if not re.search(r"[A-Z]", password):
        raise HTTPException(status_code=400, detail="Password must include an uppercase letter (A-Z).")
    if not re.search(r"[a-z]", password):
        raise HTTPException(status_code=400, detail="Password must include a lowercase letter (a-z).")
    if not re.search(r"[0-9]", password):
        raise HTTPException(status_code=400, detail="Password must include a number (0-9).")
    if not re.search(r"[^A-Za-z0-9]", password):
        raise HTTPException(status_code=400, detail="Password must include a special character (e.g. @, #, $).")


async def save_uploaded_document(upload_file: UploadFile, subfolder: str) -> str:
    """Validate and save an uploaded ID/license document with a safe random filename."""
    original_name = upload_file.filename or ""  # Read original uploaded filename
    ext = Path(original_name).suffix.lower()  # Extract file extension (e.g. .jpg, .pdf)

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPG, JPEG, PNG, and PDF files are allowed.",
        )

    file_bytes = await upload_file.read()  # Read uploaded file contents into memory
    if len(file_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded document file is empty.")
    if len(file_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="File size must not exceed 5 MB.")

    target_dir = UPLOAD_ROOT / subfolder  # e.g. backend/uploads/identity_docs
    target_dir.mkdir(parents=True, exist_ok=True)  # Create folder automatically if missing

    safe_filename = f"{uuid.uuid4().hex}{ext}"  # Unique random filename prevents path traversal
    file_path = target_dir / safe_filename  # Full path on disk
    file_path.write_bytes(file_bytes)  # Write file bytes to disk

    return f"uploads/{subfolder}/{safe_filename}"  # Return clean relative path to store in DB