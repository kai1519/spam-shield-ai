"""
predict.py
----------
Prediction pipeline for spam email detection.
Loads the saved model and vectorizer, applies preprocessing,
and returns a spam/ham prediction for any input text.
"""

import os
import pickle

from preprocessing import clean_text

# ── Paths ────────────────────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "model", "model.pkl")
VECTORIZER_PATH = os.path.join(BASE_DIR, "model", "vectorizer.pkl")


def load_artifacts():
    """
    Load the trained model and TF-IDF vectorizer from disk.

    Returns:
        tuple: (model, vectorizer)

    Raises:
        FileNotFoundError: If model or vectorizer files are missing.
    """
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"Model not found at {MODEL_PATH}. Run `python src/train.py` first."
        )
    if not os.path.exists(VECTORIZER_PATH):
        raise FileNotFoundError(
            f"Vectorizer not found at {VECTORIZER_PATH}. Run `python src/train.py` first."
        )

    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)

    with open(VECTORIZER_PATH, "rb") as f:
        vectorizer = pickle.load(f)

    return model, vectorizer


def predict(text: str, model=None, vectorizer=None) -> dict:
    """
    Predict whether an email is spam or ham.

    Args:
        text (str): Raw email text to classify.
        model: Pre-loaded model (optional; loaded from disk if None).
        vectorizer: Pre-loaded vectorizer (optional; loaded from disk if None).

    Returns:
        dict: {
            "prediction": "spam" | "ham",
            "label": 1 | 0,
            "confidence": float  # probability of the predicted class
        }
    """
    if model is None or vectorizer is None:
        model, vectorizer = load_artifacts()

    # Preprocess
    cleaned = clean_text(text)

    # Vectorize
    features = vectorizer.transform([cleaned])

    # Predict
    label = int(model.predict(features)[0])
    proba = model.predict_proba(features)[0]
    confidence = round(float(proba[label]), 4)

    return {
        "prediction": "spam" if label == 1 else "ham",
        "label": label,
        "confidence": confidence,
    }


# ── CLI usage ─────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import sys

    sample_texts = [
        "Congratulations! You've won a free iPhone. Click here to claim now!!!",
        "Hey, are we still meeting at 3pm today?",
        "URGENT: Your account has been suspended. Verify now to avoid charges.",
        "Can you send me the report by end of day?",
    ]

    texts = sys.argv[1:] if len(sys.argv) > 1 else sample_texts

    model, vectorizer = load_artifacts()
    print("\n─── Spam Detector Predictions ───\n")
    for text in texts:
        result = predict(text, model, vectorizer)
        label_icon = "🚫 SPAM" if result["label"] == 1 else "✅ HAM"
        print(f"Text       : {text[:80]}...")
        print(f"Prediction : {label_icon}  (confidence: {result['confidence']*100:.1f}%)")
        print()
