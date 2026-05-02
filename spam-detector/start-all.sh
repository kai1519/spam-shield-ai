#!/bin/bash

# Start All Services Script
# This script starts the ML API, Backend, and Frontend in separate terminals

echo "🚀 Starting Spam Detector Full Stack Application..."
echo ""

# Check if Python is installed
if ! command -v python &> /dev/null; then
    echo "❌ Python is not installed. Please install Python 3.11+"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

echo "✅ Prerequisites check passed"
echo ""

# Start ML API
echo "📊 Starting ML API on port 8000..."
cd "$(dirname "$0")"
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 &
ML_PID=$!
echo "ML API PID: $ML_PID"
sleep 3

# Start Backend
echo "🔧 Starting Backend on port 5000..."
cd backend
npm start &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"
cd ..
sleep 3

# Start Frontend
echo "🎨 Starting Frontend on port 5173..."
cd frontend
npm run dev &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"
cd ..

echo ""
echo "✅ All services started!"
echo ""
echo "📝 Service URLs:"
echo "   Frontend:  http://localhost:5173"
echo "   Backend:   http://localhost:5000"
echo "   ML API:    http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for Ctrl+C
trap "echo ''; echo '🛑 Stopping all services...'; kill $ML_PID $BACKEND_PID $FRONTEND_PID; exit" INT
wait
