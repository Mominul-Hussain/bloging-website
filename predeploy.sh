#!/bin/bash

# 🚀 Quick Deployment Script
# Run this before deploying to ensure everything is ready

echo "🔍 Checking project structure..."

# Check if we're in the right directory
if [ ! -f "render.yaml" ]; then
    echo "❌ Error: render.yaml not found. Please run this from the project root."
    exit 1
fi

echo "✅ Project structure looks good!"

# Check backend dependencies
echo "🔍 Checking backend dependencies..."
cd backend
if npm list --depth=0 > /dev/null 2>&1; then
    echo "✅ Backend dependencies OK"
else
    echo "⚠️  Installing backend dependencies..."
    npm install
fi

# Check frontend dependencies
echo "🔍 Checking frontend dependencies..."
cd ../frontend
if npm list --depth=0 > /dev/null 2>&1; then
    echo "✅ Frontend dependencies OK"
else
    echo "⚠️  Installing frontend dependencies..."
    npm install
fi

# Test frontend build
echo "🔨 Testing frontend build..."
if npm run build > /dev/null 2>&1; then
    echo "✅ Frontend builds successfully!"
    rm -rf build # Clean up test build
else
    echo "❌ Frontend build failed. Check for errors."
    exit 1
fi

cd ..

echo ""
echo "🎉 Project is ready for deployment!"
echo ""
echo "Next steps:"
echo "1. Push to GitHub: git add . && git commit -m 'Ready for deployment' && git push"
echo "2. Deploy backend to Render using render.yaml"
echo "3. Deploy frontend to Netlify using netlify.toml"
echo "4. Update CORS settings with actual URLs"
echo ""
echo "For detailed instructions, see: deploy.md"
