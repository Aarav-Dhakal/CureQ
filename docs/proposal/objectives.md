# CureQ — Project Objectives

## Primary Objective

To design and develop a web-based, AI-powered OPD appointment and queue optimization platform (CureQ) for B.P. Koirala Institute of Health Sciences (BPKIHS), Dharan, that reduces patient waiting times, improves queue management, and uses machine learning to assist both patients and hospital staff.

## Specific Objectives

1. **To develop an online appointment booking system** that allows patients to register, view available doctors and OPD departments at BPKIHS, and book appointment slots with digital token numbers — eliminating the need for a physical visit just to register.

2. **To build an AI-based symptom-to-department recommendation system** that uses Natural Language Processing (TF-IDF + Naive Bayes) to suggest the most suitable OPD department based on symptoms typed by the patient, along with a confidence score and a clear disclaimer that it is not a medical diagnosis.

3. **To implement a machine learning-based waiting-time prediction model** (Random Forest Regression) that estimates how long a patient will need to wait based on queue position, doctor's average consultation time, time of day, and other features.

4. **To develop an appointment no-show prediction model** (Logistic Regression) that estimates the probability of a patient not attending their appointment, helping hospital administrators plan and send timely email reminders.

5. **To implement an intelligent queue management system with elderly priority boost** that automatically moves patients aged 60 and above forward by 3 positions in the queue, while maintaining fairness (arrival order among elderly patients is preserved).

6. **To provide real-time virtual queue tracking** using WebSockets, so patients can monitor their queue position and estimated waiting time from home without being physically present at the hospital.

7. **To create a bilingual user interface** (English and Nepali) with role-based dashboards for patients, doctors, and administrators/receptionists to manage the entire OPD workflow.
