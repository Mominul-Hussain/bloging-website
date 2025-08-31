@echo off
echo 🚀 Quick Deployment Check
echo.

REM Check if we're in the right directory
if not exist render.yaml (
    echo ❌ Error: render.yaml not found. Please run this from the project root.
    pause
    exit /b 1
)

echo ✅ Project structure looks good!

REM Check backend dependencies
echo 🔍 Checking backend dependencies...
cd backend
npm list --depth=0 >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  Installing backend dependencies...
    npm install
) else (
    echo ✅ Backend dependencies OK
)

REM Check frontend dependencies
echo 🔍 Checking frontend dependencies...
cd ..\frontend
npm list --depth=0 >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  Installing frontend dependencies...
    npm install
) else (
    echo ✅ Frontend dependencies OK
)

REM Test frontend build
echo 🔨 Testing frontend build...
npm run build >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Frontend builds successfully!
    rmdir /s /q build 2>nul
) else (
    echo ❌ Frontend build failed. Check for errors.
    cd ..
    pause
    exit /b 1
)

cd ..

echo.
echo 🎉 Project is ready for deployment!
echo.
echo Next steps:
echo 1. Push to GitHub: git add . ^&^& git commit -m "Ready for deployment" ^&^& git push
echo 2. Deploy backend to Render using render.yaml
echo 3. Deploy frontend to Netlify using netlify.toml
echo 4. Update CORS settings with actual URLs
echo.
echo For detailed instructions, see: deploy.md
pause
