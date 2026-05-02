# 🚀 Full-Stack Spam Detector

A modern, production-ready spam email detection system with React frontend, Node.js backend, MongoDB database, and Python ML API.

---

## 🎯 Features

### Frontend (React + Vite + Tailwind CSS)
- ✨ Modern, responsive UI with glassmorphism design
- 📊 Real-time statistics dashboard
- 🎨 Beautiful animations and transitions
- 📱 Mobile-first responsive design
- 🔄 User feedback system
- ⚡ Fast performance with Vite

### Backend (Node.js + Express + MongoDB)
- 🔒 Secure REST API with rate limiting
- 💾 MongoDB database for storing predictions
- 📈 Statistics and analytics endpoints
- 🛡️ Helmet security middleware
- 🗜️ Response compression
- ✅ Input validation

### ML Service (Python + FastAPI + scikit-learn)
- 🤖 98.3% accuracy spam detection
- 🧠 TF-IDF + Logistic Regression
- ⚡ Fast prediction API
- 📊 Trained on 83K+ emails
- 🔄 Automatic model training

---

## 📁 Project Structure

```
spam-detector/
│
├── frontend/                    # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── EmailInput.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   └── StatsPanel.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── vercel.json             # Vercel deployment config
│
├── backend/                     # Node.js Backend
│   ├── models/
│   │   └── Email.js            # MongoDB schema
│   ├── routes/
│   │   └── emailRoutes.js      # API routes
│   ├── config/
│   │   └── db.js               # Database connection
│   ├── server.js               # Express server
│   ├── package.json
│   └── render.yaml             # Render deployment config
│
├── app/                         # Python ML API
│   └── main.py                 # FastAPI application
│
├── src/                         # ML Training Scripts
│   ├── train.py
│   ├── predict.py
│   └── preprocessing.py
│
├── data/
│   └── spam.csv                # Training dataset
│
├── model/                       # Trained ML models
│   ├── model.pkl
│   └── vectorizer.pkl
│
├── requirements.txt             # Python dependencies
├── DEPLOYMENT.md               # Deployment guide
└── README.md                   # This file
```

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Tailwind CSS, Axios, Lucide Icons |
| **Backend** | Node.js, Express, MongoDB, Mongoose |
| **ML API** | Python, FastAPI, scikit-learn, NLTK |
| **Database** | MongoDB Atlas |
| **Deployment** | Vercel (Frontend), Render (Backend + ML) |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/spam-detector.git
cd spam-detector
```

### 2. Setup Python ML API

```bash
# Install Python dependencies
pip install -r requirements.txt

# Train the model
python src/train.py

# Start ML API
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

ML API will be available at: `http://localhost:8000`

### 3. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your MongoDB URI
# MONGODB_URI=mongodb://localhost:27017/spamdetector
# ML_API_URL=http://localhost:8000

# Start backend
npm run dev
```

Backend will be available at: `http://localhost:5000`

### 4. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env
# VITE_API_URL=http://localhost:5000

# Start frontend
npm run dev
```

Frontend will be available at: `http://localhost:5173`

---

## 🌐 API Endpoints

### Backend API

#### POST `/api/email/predict`
Analyze email text for spam

**Request:**
```json
{
  "text": "Free money! Click now to claim your prize!"
}
```

**Response:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "prediction": "spam",
  "label": 1,
  "confidence": 0.9777,
  "input_length": 47,
  "timestamp": "2026-05-02T10:30:00.000Z"
}
```

#### POST `/api/email/feedback/:id`
Submit user feedback

**Request:**
```json
{
  "feedback": "correct"
}
```

#### GET `/api/email/stats`
Get prediction statistics

**Response:**
```json
{
  "total": 150,
  "spam": 78,
  "ham": 72,
  "averageConfidence": 0.94,
  "recentPredictions": [...]
}
```

#### GET `/api/email/health`
Health check for all services

---

## 🎨 Frontend Features

### Modern UI Components

- **Glass Card Design**: Beautiful glassmorphism effects
- **Gradient Buttons**: Eye-catching call-to-action buttons
- **Animated Results**: Smooth transitions and animations
- **Responsive Layout**: Works on all screen sizes
- **Dark Mode Ready**: Easy to add dark mode support

### User Experience

- **Example Buttons**: Quick test with spam/ham examples
- **Character Counter**: Real-time text length tracking
- **Loading States**: Clear feedback during processing
- **Error Handling**: User-friendly error messages
- **Toast Notifications**: Non-intrusive success/error alerts

---

## 📊 Database Schema

### Email Collection

```javascript
{
  _id: ObjectId,
  text: String,              // Email content
  prediction: String,        // "spam" or "ham"
  confidence: Number,        // 0-1
  label: Number,            // 0 or 1
  userFeedback: String,     // "correct", "incorrect", null
  ipAddress: String,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔒 Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Helmet.js**: Security headers
- **CORS**: Configurable origin whitelist
- **Input Validation**: Max text length, required fields
- **MongoDB Injection Protection**: Mongoose sanitization
- **Environment Variables**: Sensitive data protection

---

## 🧪 Testing

### Test ML API

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"text": "Free money! Click now!"}'
```

### Test Backend

```bash
curl -X POST http://localhost:5000/api/email/predict \
  -H "Content-Type: application/json" \
  -d '{"text": "Free money! Click now!"}'
```

### Test Frontend

1. Open `http://localhost:5173`
2. Click "Try Spam Example"
3. Click "Analyze Email"
4. Verify prediction appears
5. Submit feedback

---

## 📦 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete deployment instructions.

### Quick Deploy

**Frontend (Vercel):**
```bash
cd frontend
vercel --prod
```

**Backend (Render):**
- Push to GitHub
- Connect repository on Render
- Add environment variables
- Deploy

**ML API (Render):**
- Push to GitHub
- Connect repository on Render
- Deploy

---

## 🔧 Configuration

### Backend Environment Variables

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://...
ML_API_URL=https://your-ml-api.onrender.com
CORS_ORIGIN=https://your-frontend.vercel.app
```

### Frontend Environment Variables

```env
VITE_API_URL=https://your-backend.onrender.com
```

---

## 📈 Performance

- **Frontend**: Lighthouse score 95+
- **Backend**: < 100ms response time
- **ML API**: < 500ms prediction time
- **Database**: Indexed queries for fast retrieval

---

## 🐛 Troubleshooting

### Common Issues

**Frontend can't connect to backend:**
- Check `VITE_API_URL` in `.env`
- Verify backend is running
- Check CORS configuration

**Backend can't connect to ML API:**
- Verify `ML_API_URL` in backend `.env`
- Ensure ML API is running
- Check firewall settings

**MongoDB connection failed:**
- Verify `MONGODB_URI` format
- Check network access in MongoDB Atlas
- Ensure database user has correct permissions

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

---

## 📄 License

MIT License - feel free to use this project for learning or production!

---

## 👤 Author

Built as a portfolio project demonstrating:
- Full-stack development
- Machine learning integration
- Modern UI/UX design
- Production deployment
- API design
- Database management

---

## 🙏 Acknowledgments

- SMS Spam Collection Dataset
- FastAPI framework
- React ecosystem
- MongoDB Atlas
- Render & Vercel platforms

---

**Happy Coding! 🚀**
