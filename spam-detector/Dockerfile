# ── Base Image ────────────────────────────────────────────────────────────────
FROM python:3.11-slim

# ── Environment ───────────────────────────────────────────────────────────────
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app/src

# ── Working Directory ─────────────────────────────────────────────────────────
WORKDIR /app

# ── System Dependencies ───────────────────────────────────────────────────────
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# ── Python Dependencies ───────────────────────────────────────────────────────
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ── Download NLTK Data ────────────────────────────────────────────────────────
RUN python -c "import nltk; nltk.download('stopwords', quiet=True); nltk.download('punkt', quiet=True)"

# ── Copy Project Files ────────────────────────────────────────────────────────
COPY . .

# ── Train Model at Build Time ─────────────────────────────────────────────────
# This requires data/spam.csv to be present in the build context.
# Comment out if you prefer to mount a pre-trained model instead.
RUN python src/train.py

# ── Expose Port ───────────────────────────────────────────────────────────────
EXPOSE 8000

# ── Start API ─────────────────────────────────────────────────────────────────
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
