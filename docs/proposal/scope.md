# CureQ — Scope and Out-of-Scope

## Target Institution

**B.P. Koirala Institute of Health Sciences (BPKIHS), Dharan, Nepal**

CureQ is designed for a single hospital in this version. Multi-hospital or multi-branch support is out of scope.

---

## In Scope

### Features

| # | Feature | Description |
|---|---------|-------------|
| 1 | AI Symptom Checker | NLP-based text classification (TF-IDF + Multinomial Naive Bayes) maps patient-typed symptoms to a suggested OPD department with a confidence score. Includes a clear "not a diagnosis" disclaimer. |
| 2 | Smart Appointment Booking | Patients browse departments and doctors, see real-time slot availability, and book an OPD appointment. System generates a digital token number. |
| 3 | Wait-Time Prediction | Random Forest Regression model estimates waiting time in minutes using queue position, doctor avg. consult time, time of day, and other features. |
| 4 | No-Show Risk Prediction | Logistic Regression model estimates the probability (0–1) that a patient will not attend their appointment. Shown to admins for planning. |
| 5 | Elderly Priority Boost | Patients aged 60+ are automatically moved forward by 3 positions in the queue. Fairness rule: arrival order among elderly patients is preserved. |
| 6 | Virtual Queue Tracking | WebSocket-based live queue position and estimated wait-time, viewable from home. |

### User Roles

| Role | Capabilities |
|------|-------------|
| Patient | Register, log in, edit profile, use symptom checker, book/cancel appointments, view token, see live queue position and predicted wait time |
| Doctor | Log in, view today's queue, call next patient, mark consultation done / no-show |
| Admin / Receptionist | Manage departments, doctors, schedules; check-in patients on arrival; view analytics dashboard |

### Business Rules

- **Cancellation:** Patients can cancel at any time.
- **Rebook after cancel:** Allowed, but the patient's queue position resets to last.
- **Email reminders:** System sends appointment reminder emails.
- **Bilingual UI:** English and Nepali (नेपाली) with language switching.
- **Receptionist check-in:** Patients are checked in by the receptionist on arrival.

### OPD Departments (Based on BPKIHS)

The system will include the following OPD departments, reflecting the actual departments at BPKIHS Dharan:

| # | Department | Nepali Name |
|---|-----------|-------------|
| 1 | Internal Medicine | आन्तरिक चिकित्सा |
| 2 | General Surgery | सामान्य शल्यक्रिया |
| 3 | Orthopedics | हाडजोर्नी |
| 4 | Obstetrics & Gynaecology | प्रसूति तथा स्त्री रोग |
| 5 | Pediatrics | बालरोग |
| 6 | Ophthalmology (Eye) | नेत्र |
| 7 | ENT (Otolaryngology) | कान, नाक, घाँटी |
| 8 | Dermatology | छालारोग |
| 9 | Psychiatry | मनोचिकित्सा |
| 10 | Pulmonology | श्वासप्रश्वास |
| 11 | Cardiology | हृदयरोग |
| 12 | Gastroenterology | पाचन रोग |
| 13 | Dental | दन्त |
| 14 | General Practice / Emergency | सामान्य चिकित्सा / आकस्मिक |

> **Note:** Additional departments can be added by the admin through the admin dashboard.

### Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite), Tailwind CSS, Recharts |
| Backend | FastAPI, Python 3.11, JWT auth, WebSockets |
| Database | PostgreSQL + SQLAlchemy (Alembic migrations) |
| AI / ML | scikit-learn, pandas, NumPy (models saved with joblib) |
| Email | SMTP (via FastAPI BackgroundTasks) |
| i18n | react-i18next (English + Nepali) |
| Deployment | Docker, Render or Railway |

### ML Models

| Model | Algorithm | Input → Output |
|-------|-----------|----------------|
| Symptom → Department | TF-IDF + Multinomial Naive Bayes | Symptom text → department + confidence |
| Wait-Time Predictor | Random Forest Regression | Queue/appointment features → estimated minutes |
| No-Show Predictor | Logistic Regression | Appointment/patient features → risk probability 0–1 |

---

## Out of Scope

The following features are **NOT** included in this 6-month project:

| # | Feature | Reason |
|---|---------|--------|
| 1 | Video consultation / Telemedicine | Removed per supervisor feedback. Patients visit in person. |
| 2 | Multi-hospital / multi-branch support | CureQ targets BPKIHS only in this version. |
| 3 | Mobile app (Android/iOS) | Web-only. Mobile-responsive design is in scope. |
| 4 | SMS reminders | Email only. SMS integration is future work. |
| 5 | Reinforcement learning for slot optimization | Beyond FYP scope. |
| 6 | Virtual follow-up appointments | Out of scope per project brief. |
| 7 | Payment / billing integration | Not part of queue optimization. |
| 8 | Electronic health records (EHR) | CureQ manages appointments and queues, not medical records. |
| 9 | Prescription management | Not part of the OPD queue workflow. |
| 10 | Real patient data | Synthetic/public datasets will be used. Clearly labeled. |
