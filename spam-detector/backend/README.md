# Backend API - Spam Detector

Node.js/Express backend with MongoDB for the Spam Detector application.

## Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your MongoDB URI and ML API URL

# Start development server
npm run dev

# Start production server
npm start
```

## Environment Variables

Create a `.env` file:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/spamdetector
ML_API_URL=http://localhost:8000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

## API Endpoints

### POST /api/email/predict
Analyze email for spam

### POST /api/email/feedback/:id
Submit user feedback

### GET /api/email/stats
Get prediction statistics

### GET /api/email/health
Health check for all services

## Deployment

See [DEPLOYMENT.md](../DEPLOYMENT.md) for Render deployment instructions.
