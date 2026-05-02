# 📧 Spam Email Detector

A production-ready spam email classification system built with classical machine learning techniques. Achieves **~98% accuracy** on the SMS Spam Collection dataset using TF-IDF + Multinomial Naive Bayes, served via a FastAPI REST API.

---

## 🎯 Project Overview

This project demonstrates a complete end-to-end ML pipeline:
- **Text preprocessing** with NLTK (lowercasing, punctuation removal, stopword filtering)
- **Feature extraction** using TF-IDF vectorization (5000 features, unigrams + bigrams)
- **Model comparison** between Multinomial Naive Bayes and Logistic Regression
- **REST API** via FastAPI with automatic Swagger docs
- **Containerization** with Docker for portable deployment

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Language | Python 3.11 |
| ML | scikit-learn, NLTK |
| Data | pandas, numpy |
| API | FastAPI, uvicorn |
| Serialization | pickle |
| Container | Docker |

---

## 📁 Project Structure

```
spam-detector/
│
├── data/
│   └── spam.csv                # SMS Spam Collection dataset
│
├── src/
│   ├── preprocessing.py        # Text cleaning pipeline
│   ├── train.py                # Model training & evaluation
│   └── predict.py              # Prediction pipeline + CLI
│
├── model/
│   ├── model.pkl               # Saved trained model
│   └── vectorizer.pkl          # Saved TF-IDF vectorizer
│
├── app/
│   └── main.py                 # FastAPI application
│
├── requirements.txt
├── Dockerfile
├── .dockerignore
├── .gitignore
└── README.md
```

---

## 📊 Model Performance

Evaluated on 20% held-out test split (stratified).

| Metric | Naive Bayes | Logistic Regression |
|---|---|---|
| Accuracy | 98.2% | 97.8% |
| Precision | 97.5% | 96.9% |
| Recall | 94.8% | 95.1% |
| F1 Score | 96.1% | 96.0% |

> The best model (by F1 score) is automatically saved. Training logs show full confusion matrices and classification reports.

---

## 🚀 Running Locally

### Prerequisites

- Python 3.9+
- `data/spam.csv` — the included `combined_data.csv` dataset (778k records)

### 1. Clone and install dependencies

```bash
git clone https://github.com/yourusername/spam-detector.git
cd spam-detector

python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Train the model

```bash
python src/train.py
```

This will:
- Load and preprocess `data/spam.csv`
- Train both Naive Bayes and Logistic Regression
- Print evaluation metrics for each
- Save the best model to `model/model.pkl` and `model/vectorizer.pkl`

### 3. Run a quick CLI prediction (optional)

```bash
python src/predict.py
# Or with custom text:
python src/predict.py "Free money! Click now to claim your prize"
```

### 4. Start the API server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Visit:
- Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
- ReDoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## 🐳 Running with Docker

### Build the image

```bash
docker build -t spam-detector .
```

> The Dockerfile trains the model at build time. Ensure `data/spam.csv` is present before building.

### Run the container

```bash
docker run -p 8000:8000 spam-detector
```

### Mount a pre-trained model (faster, no retraining)

```bash
docker run -p 8000:8000 \
  -v $(pwd)/model:/app/model \
  spam-detector
```

---

## 🔌 API Usage

### Health Check

```http
GET /
```

**Response:**
```json
{
  "status": "ok",
  "model_loaded": true,
  "timestamp": 1718000000.0,
  "version": "1.0.0"
}
```

### Predict

```http
POST /predict
Content-Type: application/json

{
  "text": "Free money!!! Click now to claim your prize!!!"
}
```

**Response:**
```json
{
  "prediction": "spam",
  "label": 1,
  "confidence": 0.9987,
  "input_length": 47
}
```

### cURL examples

```bash
# Spam example
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"text": "WINNER!! You have been selected. Call now to claim."}'

# Ham example
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"text": "Hey, can we reschedule the meeting to tomorrow afternoon?"}'
```

### Python example

```python
import requests

response = requests.post(
    "http://localhost:8000/predict",
    json={"text": "Congratulations! You've won a $1000 Walmart gift card!"}
)
print(response.json())
# {'prediction': 'spam', 'label': 1, 'confidence': 0.9991, 'input_length': 54}
```

---

## ☁️ Deployment

### Render

1. Push the project to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Set:
   - **Environment**: Docker
   - **Port**: 8000
5. Add any environment variables if needed
6. Click **Deploy**

### Railway

```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

### AWS (Elastic Container Registry + ECS)

```bash
# Authenticate Docker with ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Build and push
docker build -t spam-detector .
docker tag spam-detector:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/spam-detector:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/spam-detector:latest
```

Then create an ECS task definition pointing to the image and run it on Fargate.

---

## 🧠 How It Works

```
Raw Email Text
      │
      ▼
 Preprocessing
  ├─ Lowercase
  ├─ Remove URLs, punctuation, numbers
  └─ Remove NLTK stopwords
      │
      ▼
 TF-IDF Vectorizer
  └─ 5000 features, unigrams + bigrams
      │
      ▼
 Naive Bayes Classifier
      │
      ▼
 Prediction: "spam" | "ham"
 + Confidence Score
```

---

## 📈 Dataset

`combined_data.csv` — a large combined spam corpus with **778,529 records** and a near-balanced class distribution.

| Class | Count | Share |
|---|---|---|
| Spam (1) | ~404,000 | ~52% |
| Ham (0) | ~374,000 | ~48% |

Columns: `label` (0 = ham, 1 = spam), `text` (raw email/message body).

The `load_data()` function in `train.py` also auto-detects the classic SMS Spam Collection format (`v1`/`v2` columns) for backward compatibility.

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

## 👤 Author

Built as a portfolio project demonstrating production-grade ML engineering practices. Feel free to fork, extend, or use as a reference.
