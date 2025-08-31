@echo off
echo 🚀 Setting up Devnovate Blog Platform...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js ^(v14 or higher^) and try again.
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed

REM Setup Backend
echo 📦 Setting up backend...
cd backend

REM Copy environment file if it doesn't exist
if not exist .env (
    echo 📄 Creating .env file from template...
    copy .env.example .env
    echo ⚠️  Please edit backend\.env file with your configuration
)

REM Install backend dependencies
echo 📦 Installing backend dependencies...
npm install

REM Create upload directories
echo 📁 Creating upload directories...
if not exist uploads mkdir uploads
if not exist uploads\avatars mkdir uploads\avatars
if not exist uploads\blog-images mkdir uploads\blog-images
if not exist uploads\misc mkdir uploads\misc

echo ✅ Backend setup complete

REM Setup Frontend
echo 📦 Setting up frontend...
cd ..\frontend

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
npm install

echo ✅ Frontend setup complete

echo.
echo 🎉 Setup complete! Here's how to run the application:
echo.
echo 1. Start MongoDB:
echo    net start MongoDB
echo.
echo 2. Start the backend server:
echo    cd backend
echo    npm run dev
echo.
echo 3. In a new terminal, start the frontend:
echo    cd frontend
echo    npm start
echo.
echo 4. Open your browser and go to: http://localhost:3000
echo.
echo 📝 Don't forget to:
echo    - Edit backend\.env with your MongoDB URI and other settings
echo    - Create an admin account and update the role in MongoDB
echo.
echo 🎊 Happy blogging!
pause
