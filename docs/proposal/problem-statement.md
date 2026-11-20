# CureQ — Problem Statement

## Background

B.P. Koirala Institute of Health Sciences (BPKIHS) in Dharan, Nepal, is one of the largest teaching hospitals in eastern Nepal. Its outpatient department (OPD) serves hundreds of patients daily across departments such as Internal Medicine, Surgery, Orthopedics, Dermatology, ENT, Ophthalmology, Pediatrics, Obstetrics & Gynaecology, and Psychiatry.

Despite being a leading institution, the OPD appointment and queue management process still relies heavily on manual systems, paper-based token distribution, and physical waiting in crowded hospital halls.

## The Problem

Patients visiting the BPKIHS OPD currently face several problems:

1. **Long and uncertain waiting times.** Patients arrive at the hospital without knowing how long they will have to wait. There is no system to estimate or display expected waiting times. Patients often wait 2–4 hours without any update.

2. **No online appointment booking.** Patients must physically visit the hospital to register and get a token. This wastes an entire trip if the doctor's schedule is already full.

3. **Unorganised queues.** Token numbers are distributed manually, and there is no live tracking of queue progress. Patients frequently miss their turn or do not know when to be ready.

4. **No-shows waste limited slots.** Some patients book or take a token but do not show up. This wastes appointment slots that could have been used by other patients. The hospital has no way to predict or manage this.

5. **Elderly patients wait too long.** Senior citizens (age 60 and above) are forced to wait in the same queue as everyone else, often standing in crowded halls for hours. There is no priority mechanism for elderly or vulnerable patients.

6. **Patients do not know which department to visit.** Many patients arrive at the hospital unsure whether they should go to Internal Medicine, ENT, Dermatology, or another department. They spend time asking around or visiting the wrong department first.

7. **No remote queue visibility.** Patients cannot check their queue position from home. They must be physically present at the hospital the entire time, even if their turn is hours away.

## Impact

These problems lead to:
- Patient frustration and dissatisfaction.
- Overcrowded OPD waiting areas.
- Wasted appointment slots due to no-shows.
- Longer effective waiting times for all patients.
- Unnecessary hospital visits for registration.
- Hardship for elderly and vulnerable patients.

## Why an AI-Powered Solution

A technology-based solution can address these problems by:
- Enabling **online appointment booking** so patients can reserve slots from home.
- Using **AI-based symptom analysis** to suggest the correct OPD department before the patient even arrives.
- **Predicting waiting times** using machine learning, so patients know when to arrive.
- **Predicting no-show risk** so the hospital can manage overbooking or send reminders.
- Implementing an **elderly priority boost** to automatically move senior citizens forward in the queue.
- Providing **live queue tracking** via WebSocket so patients can monitor their position from home.

CureQ aims to be this solution — a web-based, AI-powered OPD appointment and queue optimization platform designed specifically for BPKIHS, Dharan.
