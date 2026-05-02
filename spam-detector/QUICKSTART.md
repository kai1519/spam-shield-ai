# ⚡ Quick Start Guide

Get the full-stack spam detector running in 5 minutes!

---

## 🎯 What You're Building

A production-ready spam email detector with:
- 🎨 Beautiful React frontend
- 🔧 Node.js REST API
- 🤖 Python ML service (98% accuracy)
- 💾 MongoDB database

---

## 📋 Prerequisites

Install these first:
- ✅ Node.js 18+ ([Download](https://nodejs.org/))
- ✅ Python 3.11+ ([Download](https://www.python.org/))
- ✅ MongoDB ([Atlas Free](https://www.mongodb.com/cloud/atlas) or local)

---

## 🚀 Installation (5 Steps)

### Step 1: Clone & Navigate
```bash
git clone https://github.com/yourusername/spam-detector.git
cd spam-detector
```

### Step 2: Train ML Model
```bash
pip install -r requirements.txt
python src/train.py
```
⏱️ Takes ~30 seconds. Creates trained model files.

### Step 3: Setup Backend
```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/spamdetector
ML_API_URL=http://localhost:8000
CORS_ORIGIN=http://localhost:5173
```

### Step 4: Setup Frontend
```bash
cd ../frontend
npm install
cp .env.example .env
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

### Step 5: Start Everything
```bash
cd ..

# Option A: Use start script (recommended)
./start-all.sh          # Linux/Mac
start-all.bat           # Windows

# Option B: Manual start (3 terminals)
# Terminal 1: ML API
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000

# Terminal 2: Backend
cd backend && npm start

# Terminal 3: Frontend
cd frontend && npm run dev
```

---

## 🎉 You're Done!

Open your browser to:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **ML API Docs**: http://localhost:8000/docs

---

## 🧪 Quick Test

1. Open http://localhost:5173
2. Click **"Try Spam Example"**
3. Click **"Analyze Email"**
4. See the prediction! 🎯

---

## 🌐 Deploy to Production

Ready to deploy? Follow [DEPLOYMENT.md](./DEPLOYMENT.md) for:
- ☁️ Frontend → Vercel (free)
- 🔧 Backend → Render (free)
- 🤖 ML API → Render (free)
- 💾 Database → MongoDB Atlas (free)

**Total cost: $0/month** 🎉

---

## 📚 Next Steps

- Read [FULLSTACK_README.md](./FULLSTACK_README.md) for complete documentation
- Customize the UI in `frontend/src/components/`
- Add features to `backend/routes/emailRoutes.js`
- Improve ML model in `src/train.py`

---

## 🆘 Troubleshooting

**Port already in use?**
```bash
# Change ports in .env files
```

**MongoDB connection failed?**
```bash
# Use MongoDB Atlas (free): https://www.mongodb.com/cloud/atlas
# Or install MongoDB locally
```

**ML API not loading model?**
```bash
# Ensure you ran: python src/train.py
# Check that model/ directory has .pkl files
```

---

## 💡 Pro Tips

- Use MongoDB Atlas for easier setup (no local install needed)
- Keep all 3 services running while developing
- Check browser console for frontend errors
- Check terminal logs for backend/ML errors

---

**Happy Coding! 🚀**

Need help? Check the full docs or open an issue!
