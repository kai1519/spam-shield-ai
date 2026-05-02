"""
train.py
--------
Training pipeline for spam email detection.
Trains Multinomial Naive Bayes (primary) and Logistic Regression (comparison).
Saves the best model and TF-IDF vectorizer to disk using pickle.
"""

import os
import pickle
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report,
)

from preprocessing import preprocess_series

# ── Paths ────────────────────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "data", "spam.csv")
MODEL_DIR = os.path.join(BASE_DIR, "model")
MODEL_PATH = os.path.join(MODEL_DIR, "model.pkl")
VECTORIZER_PATH = os.path.join(MODEL_DIR, "vectorizer.pkl")

os.makedirs(MODEL_DIR, exist_ok=True)


# ── Data Loading ─────────────────────────────────────────────────────────────

def load_data(path: str, sample_size: int = None) -> pd.DataFrame:
    """
    Load the spam dataset from CSV.

    Supports two formats automatically:
      Format A (combined_data.csv): columns 'label' (int 0/1) and 'text'
      Format B (SMS Spam Collection): columns 'v1' (ham/spam) and 'v2'

    Args:
        path (str): Path to spam.csv
        sample_size (int): Optional — sample this many rows for faster iteration.
                           Set to None to use the full dataset.

    Returns:
        pd.DataFrame: DataFrame with 'label' (int) and 'text' columns.
    """
    df = pd.read_csv(path, encoding="utf-8", on_bad_lines="skip")

    # Auto-detect format
    if "label" in df.columns and "text" in df.columns:
        # Format A: already has numeric label and text columns
        df = df[["label", "text"]]
        df["label"] = pd.to_numeric(df["label"], errors="coerce")
    elif "v1" in df.columns and "v2" in df.columns:
        # Format B: SMS Spam Collection ('ham'/'spam' strings)
        df = df[["v1", "v2"]]
        df.columns = ["label", "text"]
        df["label"] = df["label"].map({"ham": 0, "spam": 1})
    else:
        raise ValueError(f"Unrecognised CSV format. Columns found: {df.columns.tolist()}")

    df.dropna(inplace=True)
    df["label"] = df["label"].astype(int)

    # Optional sampling for faster experimentation
    if sample_size and sample_size < len(df):
        df = df.sample(n=sample_size, random_state=42).reset_index(drop=True)
        print(f"[Data] Sampled {sample_size:,} rows from full dataset")

    print(f"[Data] Loaded {len(df):,} records | Spam: {df['label'].sum():,} | Ham: {(df['label'] == 0).sum():,}")
    return df


# ── Evaluation ───────────────────────────────────────────────────────────────

def evaluate_model(name: str, model, X_test, y_test) -> dict:
    """
    Print and return evaluation metrics for a trained model.

    Args:
        name (str): Human-readable model name.
        model: Trained sklearn estimator.
        X_test: Test feature matrix.
        y_test: True labels.

    Returns:
        dict: Dictionary of metric scores.
    """
    y_pred = model.predict(X_test)

    metrics = {
        "accuracy":  round(accuracy_score(y_test, y_pred), 4),
        "precision": round(precision_score(y_test, y_pred), 4),
        "recall":    round(recall_score(y_test, y_pred), 4),
        "f1":        round(f1_score(y_test, y_pred), 4),
    }

    cm = confusion_matrix(y_test, y_pred)

    print(f"\n{'=' * 50}")
    print(f"  Model: {name}")
    print(f"{'=' * 50}")
    for k, v in metrics.items():
        print(f"  {k.capitalize():<12}: {v}")
    print(f"\n  Confusion Matrix:\n{cm}")
    print(f"\n{classification_report(y_test, y_pred, target_names=['Ham', 'Spam'])}")

    return metrics


# ── Training Pipeline ─────────────────────────────────────────────────────────

def train():
    """
    Main training function.

    Steps:
        1. Load and preprocess data
        2. Vectorize with TF-IDF
        3. Train Naive Bayes and Logistic Regression
        4. Evaluate both models
        5. Save the best model and vectorizer
    """
    # 1. Load data
    # sample_size=None uses all 778k rows; set e.g. 100_000 for faster iteration
    df = load_data(DATA_PATH, sample_size=None)

    # 2. Preprocess text
    print("\n[Preprocessing] Cleaning text...")
    df["clean_text"] = preprocess_series(df["text"])

    X = df["clean_text"]
    y = df["label"]

    # 3. Train/test split (80/20, stratified)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    print(f"[Split] Train: {len(X_train)} | Test: {len(X_test)}")

    # 4. TF-IDF Vectorization
    print("\n[Vectorizer] Fitting TF-IDF...")
    vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2))
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    # 5. Train models
    models = {
        "Multinomial Naive Bayes": MultinomialNB(alpha=0.1),
        "Logistic Regression":     LogisticRegression(max_iter=1000, C=1.0, solver="lbfgs"),
    }

    results = {}
    trained_models = {}

    for name, model in models.items():
        print(f"\n[Training] {name}...")
        model.fit(X_train_vec, y_train)
        results[name] = evaluate_model(name, model, X_test_vec, y_test)
        trained_models[name] = model

    # 6. Select best model by F1 score
    best_name = max(results, key=lambda k: results[k]["f1"])
    best_model = trained_models[best_name]
    print(f"\n[Best Model] {best_name} selected (F1={results[best_name]['f1']})")

    # 7. Save model and vectorizer
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(best_model, f)

    with open(VECTORIZER_PATH, "wb") as f:
        pickle.dump(vectorizer, f)

    print(f"\n[Saved] Model      → {MODEL_PATH}")
    print(f"[Saved] Vectorizer → {VECTORIZER_PATH}")
    print("\n✅ Training complete.")


if __name__ == "__main__":
    train()
