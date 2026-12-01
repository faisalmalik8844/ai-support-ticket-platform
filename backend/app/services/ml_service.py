import re
from pathlib import Path

import joblib

# Locate the backend/ml directory
BASE_DIR = Path(__file__).resolve().parents[2]
ML_DIR = BASE_DIR / "ml"

MODEL_PATH = ML_DIR / "ticket_classifier.joblib"
VECTORIZER_PATH = ML_DIR / "tfidf_vectorizer.joblib"

# Load trained artifacts
model = joblib.load(MODEL_PATH)
vectorizer = joblib.load(VECTORIZER_PATH)


def preprocess_text(text: str) -> str:
    """Apply the same preprocessing used during model training."""
    text = text.lower()
    text = re.sub(r"http\S+|www\S+", "", text)
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def predict_category(text: str) -> str:
    """Predict the category of a support ticket."""
    cleaned_text = preprocess_text(text)

    features = vectorizer.transform([cleaned_text])
    prediction = model.predict(features)

    return str(prediction[0])


def determine_rule_based_priority(text: str) -> str:
    """
    Transparent rule-based priority baseline using documented urgency keywords.
    Clearly labeled as rule-based baseline (not ML prediction), per candidate assessment specification.
    """
    cleaned = text.lower()
    urgent_keywords = [
        "urgent", "immediately", "critical", "outage", "down", "emergency", 
        "hacked", "breach", "blocked", "fail", "failed", "crash", "cannot access",
        "error 500", "fatal", "asap", "broken", "wrong invoice"
    ]
    low_keywords = [
        "minor", "suggestion", "feedback", "feature request", "typo", "cosmetic", "question"
    ]

    for kw in urgent_keywords:
        if kw in cleaned:
            return "High"

    for kw in low_keywords:
        if kw in cleaned:
            return "Low"

    return "Medium"

