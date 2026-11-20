# CureQ — Research: Existing OPD / Queue Management Systems

## 1. Qmatic (International)

**What it is:** Qmatic is a global queue management and appointment booking platform used in hospitals, banks, and government offices. It provides digital ticket dispensing, appointment scheduling, and real-time queue displays.

**What it does well:**
- Hardware + software integration (physical kiosk ticket printers, digital signage showing queue progress).
- Real-time queue monitoring dashboards for staff.
- Multi-branch support with centralized analytics.
- Customer journey mapping with wait-time tracking.

**Gaps CureQ fills:**
- Qmatic is a commercial enterprise product, expensive and unsuitable for a Nepali public teaching hospital.
- No AI-based symptom-to-department recommendation.
- No ML-based wait-time prediction — it shows current queue position but does not estimate minutes.
- No elderly priority boost logic.
- Not designed for the Nepali healthcare context or bilingual Nepali/English support.

---

## 2. QLess (International)

**What it is:** QLess is a cloud-based virtual queue management system. Patients join a queue remotely via a mobile app or website and receive SMS/notifications when their turn is approaching.

**What it does well:**
- Virtual queuing — patients wait from anywhere, not in a physical waiting room.
- SMS and app-based notifications for turn approaching.
- Analytics on wait times, no-show rates, and peak hours.
- Appointment scheduling with estimated wait times.

**Gaps CureQ fills:**
- QLess is a subscription SaaS product, not affordable or customizable for BPKIHS.
- No symptom-based department suggestion.
- No ML-based no-show prediction — it tracks no-shows but does not predict them.
- No special priority rules for elderly patients.
- Not available in Nepali.

---

## 3. Practo (India)

**What it is:** Practo is an Indian healthcare platform that allows patients to search for doctors, book appointments, and consult doctors online. It is widely used in India and has some presence in Nepal.

**What it does well:**
- Large doctor directory with reviews and ratings.
- Online appointment booking across multiple hospitals and clinics.
- Teleconsultation (video call with doctors).
- Patient medical record storage.

**Gaps CureQ fills:**
- Practo focuses on doctor discovery and teleconsultation, not on OPD queue management within a single hospital.
- No real-time queue position tracking or WebSocket-based updates.
- No AI symptom-to-department mapping (Practo has a symptom checker but it suggests diseases, not OPD departments).
- No wait-time prediction model.
- No elderly boost or queue priority logic.
- No integration with hospital-internal queue workflow (check-in, call next, mark done).

---

## Summary: What Makes CureQ Different

| Feature | Qmatic | QLess | Practo | CureQ |
|---------|--------|-------|--------|-------|
| Online appointment booking | ✅ | ✅ | ✅ | ✅ |
| Digital token / queue | ✅ | ✅ | ❌ | ✅ |
| Live queue tracking (WebSocket) | Partial | ✅ | ❌ | ✅ |
| AI symptom → department | ❌ | ❌ | ❌ | ✅ |
| ML wait-time prediction | ❌ | ❌ | ❌ | ✅ |
| ML no-show prediction | ❌ | ❌ | ❌ | ✅ |
| Elderly priority boost | ❌ | ❌ | ❌ | ✅ |
| Bilingual (English + Nepali) | ❌ | ❌ | ❌ | ✅ |
| Designed for Nepal | ❌ | ❌ | Partial | ✅ |
| Open-source / academic | ❌ | ❌ | ❌ | ✅ |

CureQ combines appointment booking, intelligent queue management, and three ML models into a single platform tailored for a Nepali teaching hospital (BPKIHS, Dharan).
