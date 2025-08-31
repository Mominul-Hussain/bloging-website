#!/bin/bash

echo "🚀 Setting up Devnovate Blog Platform..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js (v14 or higher) and try again."
    exit 1
fi

# Check if MongoDB is installed
if ! command -v mongod &> /dev/null; then
    echo "❌ MongoDB is not installed. Please install MongoDB and try again."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Setup Backend
echo "📦 Setting up backend..."
cd backend

# Copy environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📄 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit backend/.env file with your configuration"
fi

# Install backend dependencies
echo "📦 Installing backend dependencies..."
npm install

# Create upload directories
echo "📁 Creating upload directories..."
mkdir -p uploads/avatars
mkdir -p uploads/blog-images
mkdir -p uploads/misc

echo "✅ Backend setup complete"

# Setup Frontend
echo "📦 Setting up frontend..."
cd ../frontend

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
npm install

echo "✅ Frontend setup complete"

echo "🎉 Setup complete! Here's how to run the application:"
echo ""
echo "1. Start MongoDB:"
echo "   - Windows: net start MongoDB"
echo "   - macOS: brew services start mongodb-community"
echo "   - Linux: sudo systemctl start mongod"
echo ""
echo "2. Start the backend server:"
echo "   cd backend"
echo "   npm run dev"
echo ""
echo "3. In a new terminal, start the frontend:"
echo "   cd frontend"
echo "   npm start"
echo ""
echo "4. Open your browser and go to: http://localhost:3000"
echo ""
echo "📝 Don't forget to:"
echo "   - Edit backend/.env with your MongoDB URI and other settings"
echo "   - Create an admin account and update the role in MongoDB"
echo ""
echo "🎊 Happy blogging!"
