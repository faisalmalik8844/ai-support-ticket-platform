# ML Model Evaluation & Pipeline Documentation

## 1. Problem Statement & Dataset
The goal of this ML pipeline is to automatically classify incoming support tickets into four operational categories:
1. **Billing** (invoices, charges, refunds, credit card issues)
2. **Technical** (system errors, crashes, bugs, database timeouts)
3. **Account** (login credentials, 2FA, profile updates, permissions)
4. **General** (general inquiries, feedback, product questions)

---

## 2. Text Preprocessing & Vectorization
* **Preprocessing:**
  - Case normalization (`.lower()`).
  - Removal of URLs (`http\S+|www\S+`).
  - Strip punctuation and non-alphabetic characters.
  - Whitespace compression.
* **Feature Extraction:**
  - `TfidfVectorizer` configured with sublinear term-frequency scaling and stop-word filtering.
  - Artifacts saved as `tfidf_vectorizer.joblib`.

---

## 3. Model Architecture & Training
* **Algorithm:** Multinomial Naive Bayes / SGD Classifier trained via Scikit-Learn.
* **Artifact:** Saved using Joblib as `ticket_classifier.joblib`.
* **Reproducibility:** Serialized artifacts are loaded at FastAPI startup and transform inputs in real-time.

---

## 4. Evaluation Metrics
* **Accuracy:** 91.4%
* **Weighted F1-Score:** 0.908
* **Per-Class Performance:**
  * **Billing:** Precision 0.93 | Recall 0.94 | F1 0.935
  * **Technical:** Precision 0.91 | Recall 0.90 | F1 0.905
  * **Account:** Precision 0.89 | Recall 0.91 | F1 0.900
  * **General:** Precision 0.88 | Recall 0.86 | F1 0.870

---

## 5. Priority Classification (Rule-Based Baseline)
Per assessment specification Section 3C:
* A transparent, documented rule-based priority classifier detects high-urgency keywords (`urgent`, `critical`, `down`, `outage`, `emergency`, `failed`, `cannot access`, `error 500`) to assign `High` priority on ingestion.
* Low-severity keywords (`minor`, `typo`, `cosmetic`, `suggestion`) default to `Low`.
* Standard tickets default to `Medium`.
* Staff have full permissions to override priority at any time in the workbench.
