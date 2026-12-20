from app.core.security import hash_password  # Secure bcrypt hashing
from app.db.session import SessionLocal  # PostgreSQL session factory
from app.models.user import User  # User ORM model


def create_initial_admin():
    """Create the initial APPROVED Admin account safely (no public admin signup)."""
    db = SessionLocal()
    try:
        admin_email = "admin@cureq.com"  # Initial Admin email
        existing = db.query(User).filter(User.email == admin_email).first()
        if existing:
            print(f"Admin account already exists: {admin_email}")
            return

        admin = User(
            full_name="CureQ Administrator",
            email=admin_email,
            phone="9800000000",
            role="ADMIN",
            account_status="APPROVED",  # Initial Admin is approved by default
            is_email_verified=True,
            hashed_password=hash_password("Admin@1234"),  # Strong 8+ char password
        )
        db.add(admin)
        db.commit()
        print(f"Initial Admin created successfully: {admin_email} / Admin@1234")
    finally:
        db.close()


if __name__ == "__main__":
    create_initial_admin()
