# CureQ

**AI-Powered OPD Appointment and Queue Optimization Platform**

## About

CureQ is a web-based healthcare management platform designed to improve outpatient department (OPD) appointment booking and patient queue management in hospitals.

**Author:** Aarav Dhakal  
**Type:** Final Year Project (FYP)

## Key Features (Planned)

1. **AI Symptom Checker** — NLP maps typed symptoms to a suitable OPD department (with confidence score).
2. **Smart Appointment Booking** — Real-time OPD slots with a digital token number.
3. **Wait-Time Prediction** — Approximate waiting time in minutes from live queue data.
4. **No-Show Risk Prediction** — Flags appointments with a higher chance of not showing up.
5. **Elderly Priority Boost** — Age 60+ automatically moves forward by 3 positions in the queue.
6. **Virtual Queue Tracking** — Patient sees live queue position from home using WebSockets.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite), Tailwind CSS, Recharts |
| Backend | FastAPI, Python 3.11, JWT auth, WebSockets |
| Database | PostgreSQL + SQLAlchemy (Alembic migrations) |
| AI / ML | scikit-learn, pandas, NumPy (models saved with joblib) |
| Deployment | Docker, Render or Railway |

## Project Structure

```
CureQ/
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── core/         # Config, security (JWT), dependencies
│   │   ├── db/           # Database session, base, Alembic migrations
│   │   ├── models/       # SQLAlchemy ORM models
│   │   ├── schemas/      # Pydantic request/response schemas
│   │   ├── routers/      # API route handlers
│   │   ├── services/     # Business logic (queue, slots, ML)
│   │   ├── ml/           # Trained .joblib model files
│   │   └── main.py       # FastAPI app entry point
│   ├── tests/            # Backend tests
│   └── requirements.txt  # Python dependencies
├── frontend/             # React (Vite) frontend
│   ├── public/
│   └── src/
│       ├── assets/       # Images, icons
│       ├── components/   # Reusable UI components
│       ├── pages/        # Page-level components
│       ├── layouts/      # Layout wrappers
│       ├── services/     # API client functions
│       ├── hooks/        # Custom React hooks
│       ├── context/      # React context providers
│       └── utils/        # Helper functions
├── ml-research/          # ML training & experimentation
│   ├── datasets/         # Raw + synthetic CSVs
│   ├── notebooks/        # Jupyter exploration
│   ├── experiments/      # Training scripts
│   └── saved-models/     # Trained .joblib files
├── docs/                 # Documentation
│   ├── proposal/         # Project proposal
│   ├── diagrams/         # UML, ER, DFD, architecture diagrams
│   ├── research/         # Literature review notes
│   └── meeting-logs/     # Supervisor meeting notes
├── docker-compose.yml    # Docker setup
└── .gitignore
```

## Setup Instructions

> Setup instructions will be added as the project progresses.

## Status

🟡 **Month 1 — Design and SRS** (in progress)

## Disclaimer

The AI symptom checker in CureQ only suggests an OPD department. It is **NOT** a medical diagnosis. Always consult a qualified healthcare professional.
