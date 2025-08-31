@echo off
echo 🌐 MongoDB Atlas Connection Helper
echo.

REM Check if .env file exists
if not exist ".env" (
    echo ⚠️  No .env file found. Creating from template...
    copy .env.example .env
    echo.
    echo ✅ Created .env file from template
    echo.
    echo 📝 Please edit the .env file with your MongoDB Atlas credentials:
    echo.
    echo 1. Go to https://cloud.mongodb.com/
    echo 2. Create a cluster and get your connection string
    echo 3. Replace the MONGODB_URI in .env file
    echo.
    echo Example:
    echo MONGODB_URI=mongodb+srv://username:password@cluster0.abc123.mongodb.net/super_blogging_db?retryWrites=true^&w=majority
    echo.
    pause
    exit /b 1
)

echo ✅ Found .env file
echo.

REM Read MongoDB URI from .env file
for /f "tokens=2 delims==" %%a in ('findstr /i "MONGODB_URI" .env') do set MONGO_URI=%%a

if "%MONGO_URI%"=="" (
    echo ❌ No MONGODB_URI found in .env file
    echo Please add your MongoDB Atlas connection string
    pause
    exit /b 1
)

if "%MONGO_URI%"=="mongodb://localhost:27017/super_blogging_db" (
    echo ⚠️  You're still using local MongoDB URI
    echo Please update to MongoDB Atlas connection string
    echo.
    echo Format: mongodb+srv://username:password@cluster.mongodb.net/database
    pause
    exit /b 1
)

if not "%MONGO_URI:mongodb+srv://=%"=="%MONGO_URI%" (
    echo ✅ MongoDB Atlas URI detected
) else (
    echo ⚠️  URI doesn't look like MongoDB Atlas format
    echo Expected format: mongodb+srv://username:password@cluster.mongodb.net/database
)

echo.
echo 🚀 Testing MongoDB connection...
echo.

node -e "
const mongoose = require('mongoose');
require('dotenv').config();

const testConnection = async () => {
    try {
        console.log('🔌 Attempting to connect to MongoDB Atlas...');
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 10000
        });
        console.log('✅ Successfully connected to MongoDB Atlas!');
        console.log('📊 Database:', mongoose.connection.name);
        console.log('🌐 Host:', mongoose.connection.host);
        await mongoose.connection.close();
        console.log('👋 Connection test completed successfully');
    } catch (error) {
        console.log('❌ Connection failed:', error.message);
        if (error.message.includes('authentication failed')) {
            console.log('💡 Check your username and password');
        } else if (error.message.includes('ENOTFOUND')) {
            console.log('💡 Check your cluster URL and network access');
        }
        process.exit(1);
    }
};

testConnection();
"

echo.
echo 🎉 MongoDB Atlas is ready!
echo You can now start your server with: npm run dev
echo.
pause
