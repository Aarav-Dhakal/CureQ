from pathlib import Path  # Manages uploads/profile_photos directory path
from fastapi import Depends, FastAPI, HTTPException  # Core FastAPI classes and error handler
from fastapi.middleware.cors import CORSMiddleware  # Allows React frontend to call FastAPI
from fastapi.staticfiles import StaticFiles  # Serves CureQ ID Card profile photos
from sqlalchemy import text  # Lets us run simple SQL queries like SELECT 1
from sqlalchemy.orm import Session  # Type hint for SQLAlchemy database session
from app.db.session import get_db  # Dependency that provides a DB session per request
from app.routers import admin, auth, dashboard  # Auth, Admin, and Dashboard routers

app = FastAPI(title="CureQ Backend API")  # Create the main FastAPI application

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Allow Vite React development server
    allow_credentials=True,  # Allow cookies and Authorization headers
    allow_methods=["*"],  # Allow all HTTP methods (GET, POST, PUT, PATCH, DELETE)
    allow_headers=["*"],  # Allow all request headers (Content-Type, Authorization)
)

# Serve only profile photos statically (citizenship & license files stay Admin-protected)
PROFILE_PHOTOS_DIR = Path(__file__).resolve().parents[1] / "uploads" / "profile_photos"
PROFILE_PHOTOS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads/profile_photos", StaticFiles(directory=PROFILE_PHOTOS_DIR), name="profile_photos")

app.include_router(auth.router)  # Register /api/auth/* routes
app.include_router(admin.router)  # Register /api/admin/* routes
app.include_router(dashboard.router)  # Register /api/dashboard/* and /api/appointments routes


@app.get("/")  # Root endpoint to check if FastAPI server is running
def read_root():
    return {"message": "CureQ FastAPI backend is running."}  # Return JSON response


@app.get("/health/db")  # Endpoint to test live PostgreSQL connection
def check_database_connection(db: Session = Depends(get_db)):
    """Run a simple SELECT 1 query to verify PostgreSQL connectivity."""
    try:
        db.execute(text("SELECT 1"))  # Ask PostgreSQL to execute a lightweight check query
        return {"status": "ok", "database": "connected"}  # Return success JSON
    except Exception as exc:
        raise HTTPException(
            status_code=500,  # Return HTTP 500 error if database connection fails
            detail=f"Database connection failed: {exc}",
        )
