# 🚀 Deployment Guide - Super Blogging Platform

This guide will help you deploy your Super Blogging platform to production using:
- **Backend**: Render (Free tier available)
- **Frontend**: Vercel or Netlify (Both have free tiers)
- **Database**: MongoDB Atlas (Free tier available)

## 📋 Prerequisites

Before deployment, ensure you have:
- ✅ MongoDB Atlas cluster set up
- ✅ GitHub repository with your code
- ✅ Accounts on Render and Vercel/Netlify

## 🗄️ Step 1: Setup MongoDB Atlas (if not done)

1. Create account at [MongoDB Atlas](https://cloud.mongodb.com/)
2. Create a new cluster (M0 Sandbox - Free)
3. Create database user with read/write permissions
4. Configure network access (allow all IPs: 0.0.0.0/0 for production)
5. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/super_blogging_db`

## 🖥️ Step 2: Deploy Backend to Render

### Option A: Using render.yaml (Recommended)

1. **Push code to GitHub** with the `render.yaml` file
2. **Go to [Render Dashboard](https://dashboard.render.com/)**
3. **Click "New +" → "Blueprint"**
4. **Connect your GitHub repository**
5. **Set Environment Variables** in Render dashboard:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/super_blogging_db
   JWT_SECRET=your_super_secure_jwt_secret_key_minimum_32_characters
   FRONTEND_URL=https://your-frontend-app.vercel.app
   SMTP_USER=your_gmail@gmail.com (optional)
   SMTP_PASS=your_app_password (optional)
   ```

### Option B: Manual Setup

1. **Go to [Render Dashboard](https://dashboard.render.com/)**
2. **Click "New +" → "Web Service"**
3. **Connect your GitHub repository**
4. **Configure:**
   - **Name**: super-blogging-backend
   - **Environment**: Node
   - **Region**: Oregon (or closest to your users)
   - **Branch**: main
   - **Root Directory**: backend (if backend is in subfolder, leave empty if in root)
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

5. **Add Environment Variables**:
   ```
   NODE_ENV=production
   MONGODB_URI=your_atlas_connection_string
   JWT_SECRET=your_super_secure_jwt_secret_key
   FRONTEND_URL=https://your-frontend-domain.vercel.app
   PORT=5000
   EMAIL_FROM=noreply@superblogging.com
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_app_password
   MAX_FILE_SIZE=5242880
   ALLOWED_FILE_TYPES=jpeg,jpg,png,gif
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

6. **Click "Create Web Service"**

Your backend will be available at: `https://your-app-name.onrender.com`

## 🌐 Step 3: Deploy Frontend to Vercel

### Option A: Using Vercel CLI (Recommended)

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

3. **Login to Vercel**:
   ```bash
   vercel login
   ```

4. **Deploy**:
   ```bash
   vercel --prod
   ```

5. **Set Environment Variables** in Vercel dashboard:
   ```
   REACT_APP_API_URL=https://your-backend-app.onrender.com/api
   ```

### Option B: Using Vercel Dashboard

1. **Go to [Vercel Dashboard](https://vercel.com/dashboard)**
2. **Click "New Project"**
3. **Import your GitHub repository**
4. **Configure:**
   - **Framework Preset**: Create React App
   - **Root Directory**: frontend (if frontend is in subfolder)
   - **Build Command**: `npm run build`
   - **Output Directory**: build
   - **Install Command**: `npm install`

5. **Add Environment Variable**:
   ```
   REACT_APP_API_URL=https://your-backend-app.onrender.com/api
   ```

6. **Click "Deploy"**

## 🌐 Alternative: Deploy Frontend to Netlify

### Option A: Using Netlify CLI

1. **Install Netlify CLI**:
   ```bash
   npm install -g netlify-cli
   ```

2. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

3. **Login to Netlify**:
   ```bash
   netlify login
   ```

4. **Build and deploy**:
   ```bash
   npm run build
   netlify deploy --prod --dir=build
   ```

### Option B: Using Netlify Dashboard

1. **Go to [Netlify Dashboard](https://app.netlify.com/)**
2. **Click "New site from Git"**
3. **Connect your GitHub repository**
4. **Configure:**
   - **Branch to deploy**: main
   - **Base directory**: frontend (if in subfolder)
   - **Build command**: `npm run build`
   - **Publish directory**: frontend/build

5. **Add Environment Variable**:
   ```
   REACT_APP_API_URL=https://your-backend-app.onrender.com/api
   ```

6. **Click "Deploy site"**

## 🔄 Step 4: Update CORS and Frontend URL

1. **Update backend environment variable** on Render:
   ```
   FRONTEND_URL=https://your-actual-frontend-domain.vercel.app
   ```

2. **Update frontend environment variable** on Vercel/Netlify:
   ```
   REACT_APP_API_URL=https://your-actual-backend-domain.onrender.com/api
   ```

## 🧪 Step 5: Test Your Deployment

1. **Backend Health Check**:
   Visit: `https://your-backend-app.onrender.com/api/health`
   Should return: `{"status":"OK","message":"Blog Platform API is running"}`

2. **Frontend Test**:
   Visit: `https://your-frontend-app.vercel.app`
   - Test registration/login
   - Create a test blog post
   - Verify admin functionality

## 📝 Step 6: Post-Deployment Tasks

### Create Admin User
1. **Register a normal user** through your frontend
2. **Connect to MongoDB Atlas**
3. **Update user role** to admin:
   ```javascript
   // In MongoDB Atlas → Browse Collections → users collection
   db.users.updateOne(
     { email: "your-admin@email.com" },
     { $set: { role: "admin" } }
   )
   ```

### Configure Email (Optional)
1. **Enable 2FA** on your Gmail account
2. **Generate App Password**: Google Account → Security → 2-Step Verification → App passwords
3. **Update environment variables** on Render with your Gmail credentials

## 🔧 Troubleshooting

### Common Issues:

1. **CORS Errors**:
   - Verify FRONTEND_URL is set correctly on Render
   - Check that both domains are HTTPS in production

2. **API Connection Failed**:
   - Verify REACT_APP_API_URL is correct
   - Check if backend is running: visit /api/health endpoint

3. **Database Connection Issues**:
   - Verify MongoDB Atlas credentials
   - Check network access settings (0.0.0.0/0 for production)
   - Ensure database user has proper permissions

4. **Build Failures**:
   - Check build logs on Render/Vercel
   - Verify all dependencies are in package.json
   - Check Node.js version compatibility

5. **Environment Variables Not Working**:
   - Restart services after adding environment variables
   - Check variable names are correct (case-sensitive)
   - For React, ensure variables start with REACT_APP_

## 📊 Monitoring

### Render (Backend)
- View logs in Render dashboard
- Monitor response times and errors
- Set up health check alerts

### Vercel/Netlify (Frontend)
- Monitor deploy status
- Check analytics dashboard
- View build logs for errors

### MongoDB Atlas
- Monitor database performance
- Set up alerts for high usage
- Check connection logs

## 💡 Production Tips

1. **Set up custom domains** (optional but recommended)
2. **Enable HTTPS** (automatically handled by Render/Vercel/Netlify)
3. **Configure CDN** for better performance (included with Vercel/Netlify)
4. **Set up monitoring** and alerts
5. **Regular backups** (MongoDB Atlas handles this automatically)
6. **Update dependencies** regularly for security

## 🎉 Success!

Your Super Blogging platform is now live and ready for users!

- **Backend**: `https://your-backend-app.onrender.com`
- **Frontend**: `https://your-frontend-app.vercel.app`
- **Admin Panel**: `https://your-frontend-app.vercel.app/admin`

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review logs in respective dashboards
3. Verify environment variables are set correctly
4. Test locally first to isolate deployment issues

---

**Your Super Blogging platform is production-ready!** 🚀🌐
