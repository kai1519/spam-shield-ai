# 🚀 Deployment Guide

Complete guide to deploy the Spam Detector application to production.

---

## Architecture Overview

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│  React Frontend │─────▶│  Node.js API    │─────▶│  Python ML API  │
│   (Vercel)      │      │   (Render)      │      │   (Render)      │
└─────────────────┘      └─────────────────┘      └─────────────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │  MongoDB Atlas  │
                         └─────────────────┘
```

---

## 1️⃣ Database Setup (MongoDB Atlas)

### Step 1: Create MongoDB Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up or log in
3. Click **"Build a Database"**
4. Choose **FREE** tier (M0)
5. Select your preferred cloud provider and region
6. Name your cluster (e.g., `spam-detector-cluster`)
7. Click **"Create"**

### Step 2: Configure Database Access

1. Go to **Database Access** → **Add New Database User**
2. Choose **Password** authentication
3. Username: `spamdetector`
4. Generate a secure password (save it!)
5. Set role to **"Read and write to any database"**
6. Click **"Add User"**

### Step 3: Configure Network Access

1. Go to **Network Access** → **Add IP Address**
2. Click **"Allow Access from Anywhere"** (0.0.0.0/0)
3. Click **"Confirm"**

### Step 4: Get Connection String

1. Go to **Database** → **Connect**
2. Choose **"Connect your application"**
3. Copy the connection string:
   ```
   mongodb+srv://spamdetector:<password>@cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
4. Replace `<password>` with your actual password
5. Add database name: `mongodb+srv://...mongodb.net/spamdetector?retryWrites=true&w=majority`

---

## 2️⃣ Python ML API Deployment (Render)

### Step 1: Prepare Python API

1. Ensure your Python API is in the root `spam-detector/` directory
2. Update `requirements.txt` if needed
3. Create `render.yaml` for Python service:

```yaml
services:
  - type: web
    name: spam-detector-ml-api
    env: python
    buildCommand: "pip install -r requirements.txt && python src/train.py"
    startCommand: "uvicorn app.main:app --host 0.0.0.0 --port $PORT"
    envVars:
      - key: PYTHON_VERSION
        value: 3.11.0
```

### Step 2: Deploy to Render

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure:
   - **Name**: `spam-detector-ml-api`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt && python src/train.py`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Instance Type**: Free
5. Click **"Create Web Service"**
6. Wait for deployment (5-10 minutes)
7. Copy the service URL: `https://spam-detector-ml-api.onrender.com`

---

## 3️⃣ Node.js Backend Deployment (Render)

### Step 1: Deploy Backend

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure:
   - **Name**: `spam-detector-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free

### Step 2: Add Environment Variables

Click **"Environment"** and add:

```
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://spamdetector:YOUR_PASSWORD@cluster.xxxxx.mongodb.net/spamdetector?retryWrites=true&w=majority
ML_API_URL=https://spam-detector-ml-api.onrender.com
CORS_ORIGIN=https://your-app.vercel.app
```

### Step 3: Deploy

1. Click **"Create Web Service"**
2. Wait for deployment
3. Copy the service URL: `https://spam-detector-backend.onrender.com`

---

## 4️⃣ React Frontend Deployment (Vercel)

### Step 1: Prepare Frontend

1. Update `frontend/vercel.json`:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/api/(.*)",
      "destination": "https://spam-detector-backend.onrender.com/api/$1"
    }
  ]
}
```

2. Create `frontend/.env.production`:

```
VITE_API_URL=https://spam-detector-backend.onrender.com
```

### Step 2: Deploy to Vercel

#### Option A: Vercel CLI

```bash
cd frontend
npm install -g vercel
vercel login
vercel --prod
```

#### Option B: Vercel Dashboard

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"**
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add Environment Variable:
   - `VITE_API_URL` = `https://spam-detector-backend.onrender.com`
6. Click **"Deploy"**
7. Your app will be live at: `https://your-app.vercel.app`

### Step 3: Update Backend CORS

Go back to Render backend environment variables and update:

```
CORS_ORIGIN=https://your-app.vercel.app
```

---

## 5️⃣ Post-Deployment Checklist

### Test All Services

1. **ML API Health Check**:
   ```bash
   curl https://spam-detector-ml-api.onrender.com/
   ```

2. **Backend Health Check**:
   ```bash
   curl https://spam-detector-backend.onrender.com/api/email/health
   ```

3. **Frontend**: Visit your Vercel URL

### Test Full Flow

1. Open your frontend URL
2. Enter test email text
3. Click "Analyze Email"
4. Verify prediction appears
5. Submit feedback
6. Check stats update

---

## 🔧 Troubleshooting

### ML API Issues

**Problem**: Model not loading
- **Solution**: Check build logs, ensure `python src/train.py` runs successfully
- Verify `data/spam.csv` exists

**Problem**: Timeout errors
- **Solution**: Increase timeout in backend `emailRoutes.js` (currently 10s)

### Backend Issues

**Problem**: MongoDB connection failed
- **Solution**: Verify connection string, check IP whitelist (0.0.0.0/0)
- Test connection string locally first

**Problem**: CORS errors
- **Solution**: Update `CORS_ORIGIN` environment variable with exact frontend URL

### Frontend Issues

**Problem**: API calls failing
- **Solution**: Check `VITE_API_URL` environment variable
- Verify `vercel.json` rewrites configuration
- Check browser console for errors

---

## 📊 Monitoring

### Render

- View logs: Dashboard → Service → Logs
- Monitor metrics: Dashboard → Service → Metrics
- Set up alerts: Dashboard → Service → Settings → Notifications

### Vercel

- View deployments: Dashboard → Project → Deployments
- Analytics: Dashboard → Project → Analytics
- Logs: Dashboard → Project → Logs

### MongoDB Atlas

- Monitor cluster: Dashboard → Cluster → Metrics
- View queries: Dashboard → Cluster → Performance Advisor

---

## 💰 Cost Optimization

### Free Tier Limits

- **Render**: 750 hours/month (sleeps after 15 min inactivity)
- **Vercel**: 100 GB bandwidth, unlimited deployments
- **MongoDB Atlas**: 512 MB storage, shared cluster

### Tips

1. Services on Render free tier sleep after inactivity
2. First request after sleep takes 30-60 seconds
3. Consider upgrading for production use
4. Use caching to reduce API calls

---

## 🔐 Security Best Practices

1. **Never commit `.env` files**
2. **Use strong MongoDB passwords**
3. **Enable rate limiting** (already configured)
4. **Keep dependencies updated**: `npm audit fix`
5. **Use HTTPS only** (automatic on Render/Vercel)
6. **Restrict MongoDB IP access** in production
7. **Monitor logs** for suspicious activity

---

## 🚀 Scaling Considerations

### When to Upgrade

- **Backend**: > 1000 requests/day
- **ML API**: > 500 predictions/day
- **Database**: > 500 MB data

### Upgrade Path

1. Render: Free → Starter ($7/month)
2. MongoDB: M0 → M10 ($0.08/hour)
3. Vercel: Hobby → Pro ($20/month)

---

## 📝 Environment Variables Summary

### Backend (.env)
```
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://...
ML_API_URL=https://spam-detector-ml-api.onrender.com
CORS_ORIGIN=https://your-app.vercel.app
```

### Frontend (.env.production)
```
VITE_API_URL=https://spam-detector-backend.onrender.com
```

---

## ✅ Success Criteria

Your deployment is successful when:

- ✅ Frontend loads without errors
- ✅ Can submit email for analysis
- ✅ Prediction appears within 5 seconds
- ✅ Stats panel shows data
- ✅ Feedback submission works
- ✅ All health checks return 200 OK

---

## 🆘 Support

If you encounter issues:

1. Check service logs on Render/Vercel
2. Verify all environment variables
3. Test each service independently
4. Check MongoDB connection
5. Review browser console errors

---

**Deployment Complete! 🎉**

Your spam detector is now live and ready for production use!
