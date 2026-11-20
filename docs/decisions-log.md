# CureQ — Decisions Log

This file records all project decisions made between the developer and the supervisor/stakeholder.

| # | Date | Decision | Details |
|---|------|----------|---------|
| 1 | 2026-11-20 | Hospital target | Single hospital: **BPKIHS (B.P. Koirala Institute of Health Sciences), Dharan, Nepal** |
| 2 | 2026-11-20 | Departments | Based on actual BPKIHS OPD departments (see scope document for the list) |
| 3 | 2026-11-20 | Cancellation policy | Patient can cancel at **any time**. If they cancel and rebook, their queue position resets to **last**. |
| 4 | 2026-11-20 | Rescheduling | Handled as cancel + rebook. New booking = last position in queue. |
| 5 | 2026-11-20 | Reminders | **Email reminders** are in scope. SMS is not (future work). |
| 6 | 2026-11-20 | UI language | **Bilingual: English + Nepali (नेपाली)**. UI must support language switching. |
| 7 | 2026-11-20 | Elderly boost fairness | A new elderly patient (age ≥ 60) moves 3 positions ahead of the queue end, but **never ahead of an earlier-arriving elderly patient**. Arrival order among elderly patients is preserved. |
| 8 | 2026-11-20 | Video consultation | **Not in scope**. Removed per supervisor feedback. Patients visit the hospital in person. |
| 9 | 2026-11-20 | Patient check-in | Receptionist checks in the patient on arrival. |
