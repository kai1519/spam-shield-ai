@echo off
REM Start All Services Script for Windows
REM This script starts the ML API, Backend, and Frontend in separate windows

echo 🚀 Starting Spam Detector Full Stack Application...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed. Please install Python 3.11+
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 18+
    exit /b 1
)

echo ✅ Prerequisites check passed
echo.

REM Start ML API
echo 📊 Starting ML API on port 8000...
start "ML API" cmd /k "python -m uvicorn app.main:app --host 0.0.0.0 --port 8000"
timeout /t 3 /nobreak >nul

REM Start Backend
echo 🔧 Starting Backend on port 5000...
start "Backend API" cmd /k "cd backend && npm start"
timeout /t 3 /nobreak >nul

REM Start Frontend
echo 🎨 Starting Frontend on port 5173...
start "Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ✅ All services started in separate windows!
echo.
echo 📝 Service URLs:
echo    Frontend:  http://localhost:5173
echo    Backend:   http://localhost:5000
echo    ML API:    http://localhost:8000
echo.
echo Close the terminal windows to stop the services
pause
