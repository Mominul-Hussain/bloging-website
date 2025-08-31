# Super Blogging Platform

A comprehensive MERN stack blogging platform. This application allows users to create, share, and discover engaging blog content with a modern, responsive design.

## 🚀 Features

### User Features
- **Authentication**: Secure JWT-based signup/login system
- **Blog Creation**: Rich text editor with markdown support
- **Content Management**: Create, edit, and manage your blog posts
- **User Profiles**: Customizable profiles with bio and social links
- **Interactions**: Like and comment on blog posts
- **Responsive Design**: Optimized for mobile and desktop devices

### Admin Features
- **Admin Dashboard**: Comprehensive overview with analytics
- **Content Moderation**: Approve, reject, hide, or delete blog submissions
- **User Management**: Manage user accounts and roles
- **Comment Moderation**: Approve or hide user comments
- **Analytics**: Track blog performance and user engagement

### Platform Features
- **Homepage**: Display latest and trending blogs
- **Search & Filter**: Find blogs by keywords, categories, and tags
- **Trending Section**: Blogs ranked by likes, comments, and views
- **Categories**: Organized content by technology topics
- **SEO Optimized**: Meta tags and structured data
- **Email Notifications**: Status updates for blog submissions

## 🛠️ Technology Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **Nodemailer** - Email notifications
- **Helmet** - Security middleware
- **Rate Limiting** - API protection

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **React Query** - Data fetching and caching
- **React Hook Form** - Form management
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animations
- **React Markdown** - Markdown rendering
- **Lucide React** - Icons

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14.0.0 or higher)
- **npm** or **yarn**
- **MongoDB** (v4.0.0 or higher)
- **Git**

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/blog-platform.git
cd blog-platform
```

### 2. Backend Setup

#### Navigate to backend directory
```bash
cd backend
```

#### Install dependencies
```bash
npm install
```

#### Environment Configuration
Create a `.env` file in the backend directory:
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:
```env
NODE_ENV=development
PORT=5000

# Database - Choose one option:
# Option 1: MongoDB Atlas (Recommended)
MONGODB_URI=mongodb+srv://username:password@cluster0.abc123.mongodb.net/super_blogging_db?retryWrites=true&w=majority

# Option 2: Local MongoDB (Development)
# MONGODB_URI=mongodb://localhost:27017/super_blogging_db

JWT_SECRET=your_super_secret_jwt_key_here_make_it_very_long_and_secure
JWT_EXPIRE=7d
BCRYPT_SALT_ROUNDS=12

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@superblogging.com

# Frontend URL
FRONTEND_URL=http://localhost:3000

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

#### Start MongoDB
Make sure MongoDB is running on your system:
```bash
# Windows (if installed as service)
net start MongoDB

# macOS (using Homebrew)
brew services start mongodb-community

# Linux (systemd)
sudo systemctl start mongod
```

#### Start the backend server
```bash
# Development mode with nodemon
npm run dev

# Production mode
npm start
```

The backend server will start on `http://localhost:5000`

### 3. Frontend Setup

#### Open a new terminal and navigate to frontend directory
```bash
cd frontend
```

#### Install dependencies
```bash
npm install
```

#### Environment Configuration (Optional)
Create a `.env` file in the frontend directory if you need to customize the API URL:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

#### Start the frontend server
```bash
npm start
```

The frontend application will start on `http://localhost:3000`

## 👤 Default Admin Account

After starting the application, you can create an admin account by:

1. Register a new account through the frontend
2. Access your MongoDB database
3. Update the user's role to 'admin':

```javascript
// In MongoDB shell or MongoDB Compass
db.users.updateOne(
  { email: "your-email@example.com" },
  { $set: { role: "admin" } }
)
```

## 📁 Project Structure

```
blog-platform/
├── backend/
│   ├── middleware/          # Authentication, upload, validation
│   ├── models/             # Database schemas (User, Blog)
│   ├── routes/             # API routes (auth, blogs, admin, analytics)
│   ├── utils/              # Utility functions (auth, email)
│   ├── uploads/            # File upload directory
│   ├── server.js           # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts (Auth)
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── utils/          # Utility functions
│   │   ├── App.js          # Main App component
│   │   └── index.js        # Entry point
│   ├── public/
│   ├── tailwind.config.js  # Tailwind CSS configuration
│   └── package.json
└── README.md
```

## 🚀 Usage

### User Workflow
1. **Register/Login**: Create an account or sign in
2. **Create Blog**: Write and submit your blog post
3. **Wait for Approval**: Admin reviews and approves content
4. **Published**: Your blog is live and visible to all users
5. **Engage**: Like and comment on other blogs

### Admin Workflow
1. **Access Admin Panel**: Navigate to `/admin` after logging in
2. **Review Submissions**: Check pending blog posts
3. **Moderate Content**: Approve, reject, or request changes
4. **Manage Users**: Handle user accounts and permissions
5. **Analytics**: Monitor platform performance

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt with configurable salt rounds
- **Rate Limiting**: Prevent abuse and DoS attacks
- **Input Validation**: Server-side validation for all inputs
- **File Upload Security**: Type and size restrictions
- **CORS Protection**: Configured cross-origin resource sharing
- **Helmet Security**: Security headers and protections

## 📧 Email Notifications

The platform supports email notifications for:
- **Welcome emails** for new users
- **Blog approval** notifications
- **Blog rejection** notifications with feedback

Configure your email settings in the `.env` file to enable this feature.

## 🎨 Customization

### Adding New Categories
Edit the category enum in `backend/models/Blog.js`:
```javascript
category: {
  type: String,
  required: [true, 'Please select a category'],
  enum: [
    'Technology',
    'Programming',
    'Your New Category', // Add here
    // ... other categories
  ]
}
```

### Styling
The frontend uses Tailwind CSS. Customize the design by:
- Modifying `frontend/tailwind.config.js`
- Updating component styles in `frontend/src/index.css`
- Creating new component variations

## 🚀 Deployment

### Backend Deployment
1. Set environment variables for production
2. Use process managers like PM2
3. Configure reverse proxy (Nginx)
4. Use cloud MongoDB (MongoDB Atlas)

### Frontend Deployment
1. Build the production version: `npm run build`
2. Deploy to services like Netlify, Vercel, or AWS S3
3. Update CORS settings in backend for your domain

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit your changes: `git commit -am 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🐛 Known Issues

- File uploads are stored locally (consider cloud storage for production)
- Email notifications require SMTP configuration
- Real-time features not implemented (comments need page refresh)

## 🔜 Future Enhancements

- **Real-time notifications** with WebSocket
- **Cloud storage integration** for file uploads
- **Advanced analytics** with charts and graphs
- **Social media integration** for sharing
- **Multi-language support** (i18n)
- **Progressive Web App** (PWA) features
- **Advanced search** with Elasticsearch
- **Content scheduling** for future publishing

## 📞 Support

If you encounter any issues or need help with setup:
1. Check the troubleshooting section
2. Review the GitHub issues
3. Create a new issue with detailed information

## 🏆 Acknowledgments

- Built for the community
- Inspired by modern blogging platforms
- Thanks to the open-source community for the amazing tools

---

**Happy Blogging! 🎉**
