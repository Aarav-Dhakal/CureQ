# CureQ — Research: ML Approaches

This document justifies the choice of machine learning algorithms for CureQ's three models.

---

## Model 1: Symptom → Department (Text Classification)

### Task
Given a short text describing symptoms (e.g., "I have chest pain and shortness of breath"), predict the most suitable OPD department (e.g., Cardiology).

### Chosen Approach: TF-IDF + Multinomial Naive Bayes

**Why TF-IDF (Term Frequency–Inverse Document Frequency):**
- Converts raw symptom text into numerical feature vectors.
- Gives higher weight to words that are distinctive for a particular department (e.g., "fracture" is distinctive for Orthopedics).
- Simple, fast, and well-understood — no deep learning infrastructure needed.

**Why Multinomial Naive Bayes (MNB):**
- Specifically designed for text classification with word-count or TF-IDF features.
- Works well even with small to medium-sized training datasets (important since we are using public + synthetic data).
- Fast to train and predict — suitable for real-time API responses.
- Easy to explain in an FYP defense.
- Provides probability scores for each class, which we use as a confidence score.

**Why not deep learning (BERT, etc.):**
- Requires large datasets and GPU resources, which are unnecessary for department-level classification (14 classes).
- Much harder to explain and defend in an FYP.
- Naive Bayes achieves strong performance on short medical text classification tasks (documented in literature).

**Fallback rule:** If the highest confidence score is below 0.4, the system defaults to "General Practice / Emergency" with a note asking the patient to consult the reception desk.

---

## Model 2: Wait-Time Prediction (Regression)

### Task
Given the current state of a doctor's queue, predict how many minutes a patient will wait.

### Chosen Approach: Random Forest Regression

**Planned features:**
- Queue position (number of patients ahead)
- Doctor's average consultation time (minutes)
- Department
- Hour of day
- Day of week
- Number of elderly-boosted patients ahead (they may have shorter/different consult patterns)

**Why Random Forest:**
- Handles both numerical and categorical features naturally.
- Robust to outliers and noise (important since we are using synthetic data).
- Does not require feature scaling or normalization.
- Captures non-linear relationships (e.g., wait times may increase non-linearly during peak hours).
- Provides feature importance scores — useful for the FYP report.
- Easy to compare against a simple baseline: `patients_ahead × avg_consult_time`.

**Why not linear regression:**
- Wait time likely has non-linear dependencies (e.g., lunch breaks, rush hours, doctor fatigue).
- Random Forest handles this without manual feature engineering.

**Why not neural networks:**
- Overkill for tabular data with ~6 features.
- Random Forest typically matches or outperforms neural nets on small tabular datasets.

**Evaluation metrics:** MAE (Mean Absolute Error), RMSE (Root Mean Squared Error), compared against the baseline.

---

## Model 3: No-Show Prediction (Binary Classification)

### Task
Given an appointment's features, predict the probability (0 to 1) that the patient will not show up.

### Chosen Approach: Logistic Regression

**Planned features:**
- Patient age
- Lead time (days between booking date and appointment date)
- Day of week
- Hour of appointment
- Department
- Previous no-show count (if available)
- Whether an email reminder was sent

**Why Logistic Regression:**
- Standard, well-understood algorithm for binary classification.
- Outputs calibrated probabilities (not just yes/no), which is exactly what we need for a risk score.
- Works well with class imbalance when using `class_weight='balanced'` (no-shows are typically 10–20% of appointments).
- Coefficients are directly interpretable — we can explain which features increase no-show risk.
- Fast to train and predict.
- Commonly used in healthcare no-show prediction literature.

**Why not Random Forest for this model too:**
- Logistic Regression provides better-calibrated probabilities out of the box.
- Interpretability is more important here — admins want to know *why* a patient is flagged as high-risk.
- Using a different algorithm for each model also demonstrates breadth in the FYP.

**Evaluation metrics:** Precision, Recall, F1-score, ROC-AUC curve, Confusion Matrix. Special attention to recall (we want to catch actual no-shows, even at the cost of some false positives).

---

## Summary

| Model | Algorithm | Why This One |
|-------|-----------|-------------|
| Symptom → Department | TF-IDF + Multinomial NB | Best for short text classification, fast, provides confidence scores |
| Wait-Time Predictor | Random Forest Regression | Handles non-linear tabular data, robust to noise, feature importance |
| No-Show Predictor | Logistic Regression | Calibrated probabilities, interpretable coefficients, handles class imbalance |

All three models will be trained using scikit-learn, saved with joblib, and loaded once at FastAPI startup for fast inference.
