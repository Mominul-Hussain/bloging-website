import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Components
import Layout from './components/Layout/Layout';
import PrivateRoute from './components/Auth/PrivateRoute';
import AdminRoute from './components/Auth/AdminRoute';
import LoadingSpinner from './components/UI/LoadingSpinner';

// Pages
import Home from './pages/Home';
import BlogList from './pages/BlogList';
import BlogDetail from './pages/BlogDetail';
import CreateBlog from './pages/CreateBlog';
import EditBlog from './pages/EditBlog';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import UserProfile from './pages/UserProfile';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Settings from './pages/Settings';

// Admin Pages
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminBlogs from './pages/Admin/AdminBlogs';
import AdminUsers from './pages/Admin/AdminUsers';
import AdminComments from './pages/Admin/AdminComments';

// Error Pages
import NotFound from './pages/NotFound';

function App() {
    const { isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-50">
                <LoadingSpinner size="large" />
            </div>
        );
    }

    return (
        <ThemeProvider>
            <div className="min-h-screen bg-gray-50 dark:bg-dark-50 transition-colors duration-300">
                <Layout>
                    <Routes>
                        {/* Public Routes */}
                        <Route path="/" element={<Home />} />
                        <Route path="/blogs" element={<BlogList />} />
                        <Route path="/blog/:slug" element={<BlogDetail />} />
                        <Route path="/user/:id" element={<UserProfile />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        {/* Protected Routes */}
                        <Route path="/dashboard" element={
                            <PrivateRoute>
                                <Dashboard />
                            </PrivateRoute>
                        } />

                        <Route path="/create-blog" element={
                            <PrivateRoute>
                                <CreateBlog />
                            </PrivateRoute>
                        } />

                        <Route path="/edit-blog/:id" element={
                            <PrivateRoute>
                                <EditBlog />
                            </PrivateRoute>
                        } />

                        <Route path="/profile" element={
                            <PrivateRoute>
                                <Profile />
                            </PrivateRoute>
                        } />

                        <Route path="/settings" element={
                            <PrivateRoute>
                                <Settings />
                            </PrivateRoute>
                        } />

                        {/* Admin Routes */}
                        <Route path="/admin" element={
                            <AdminRoute>
                                <AdminDashboard />
                            </AdminRoute>
                        } />

                        <Route path="/admin/blogs" element={
                            <AdminRoute>
                                <AdminBlogs />
                            </AdminRoute>
                        } />

                        <Route path="/admin/users" element={
                            <AdminRoute>
                                <AdminUsers />
                            </AdminRoute>
                        } />

                        <Route path="/admin/comments" element={
                            <AdminRoute>
                                <AdminComments />
                            </AdminRoute>
                        } />

                        {/* 404 Route */}
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </Layout>
            </div>
        </ThemeProvider>
    );
}

export default App;
