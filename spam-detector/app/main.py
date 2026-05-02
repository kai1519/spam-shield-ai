"""
app/main.py
-----------
FastAPI application for spam email detection.
Provides a REST API with health check and prediction endpoints.
"""

import sys
import os
import time

# Allow imports from src/
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from predict import load_artifacts, predict

# ── App Setup ─────────────────────────────────────────────────────────────────

app = FastAPI(
    title="Spam Email Detector API",
    description=(
        "A classical ML-based spam detection API using TF-IDF + Naive Bayes. "
        "Submit email text and receive a spam/ham classification."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Allow all origins for local dev / demo; restrict in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Load ML Artifacts at Startup ──────────────────────────────────────────────

model = None
vectorizer = None


@app.on_event("startup")
def load_model():
    """Load the trained model and vectorizer once at startup."""
    global model, vectorizer
    try:
        model, vectorizer = load_artifacts()
        print("✅ Model and vectorizer loaded successfully.")
    except FileNotFoundError as e:
        print(f"⚠️  WARNING: {e}")
        print("   Run `python src/train.py` to generate model artifacts.")


# ── Schemas ───────────────────────────────────────────────────────────────────

class PredictRequest(BaseModel):
    text: str = Field(
        ...,
        min_length=1,
        max_length=10_000,
        example="Congratulations! You've won a $1000 gift card. Click now to claim!",
    )


class PredictResponse(BaseModel):
    prediction: str          # "spam" or "ham"
    label: int               # 1 = spam, 0 = ham
    confidence: float        # probability of predicted class
    input_length: int        # character count of input


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    timestamp: float
    version: str


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/", response_model=HealthResponse, summary="Health Check")
def health_check():
    """
    Returns API health status and whether the ML model is loaded.
    """
    return HealthResponse(
        status="ok",
        model_loaded=(model is not None and vectorizer is not None),
        timestamp=time.time(),
        version="1.0.0",
    )


@app.post("/predict", response_model=PredictResponse, summary="Classify Email")
def classify_email(request: PredictRequest):
    """
    Classify an email as **spam** or **ham**.

    - **text**: Raw email body text (1–10,000 characters)

    Returns prediction label, confidence score, and input character count.
    """
    if model is None or vectorizer is None:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Run `python src/train.py` to train the model first.",
        )

    result = predict(request.text, model, vectorizer)

    return PredictResponse(
        prediction=result["prediction"],
        label=result["label"],
        confidence=result["confidence"],
        input_length=len(request.text),
    )


# ── Dev Runner ────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
