import axios from 'axios';

// Create axios instance
const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL || '/api',
    timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (userData) => api.post('/auth/register', userData),
    login: (credentials) => api.post('/auth/login', credentials),
    logout: () => api.post('/auth/logout'),
    getProfile: () => api.get('/auth/me'),
    updateProfile: (userData) => {
        const formData = new FormData();
        Object.keys(userData).forEach(key => {
            if (userData[key] !== null && userData[key] !== undefined) {
                if (key === 'socialLinks' && typeof userData[key] === 'object') {
                    Object.keys(userData[key]).forEach(socialKey => {
                        if (userData[key][socialKey]) {
                            formData.append(`socialLinks[${socialKey}]`, userData[key][socialKey]);
                        }
                    });
                } else {
                    formData.append(key, userData[key]);
                }
            }
        });
        return api.put('/auth/profile', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    changePassword: (passwordData) => api.put('/auth/password', passwordData),
};

// Blog API
export const blogAPI = {
    // Public blog endpoints
    getBlogs: (params = {}) => {
        const searchParams = new URLSearchParams();
        Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
                if (Array.isArray(params[key])) {
                    searchParams.append(key, params[key].join(','));
                } else {
                    searchParams.append(key, params[key]);
                }
            }
        });
        return api.get(`/blogs?${searchParams.toString()}`);
    },

    getBlogBySlug: (slug) => api.get(`/blogs/${slug}`),

    // User blog management
    createBlog: (blogData) => {
        const formData = new FormData();
        Object.keys(blogData).forEach(key => {
            if (blogData[key] !== null && blogData[key] !== undefined) {
                if (Array.isArray(blogData[key])) {
                    blogData[key].forEach(item => formData.append(key, item));
                } else {
                    formData.append(key, blogData[key]);
                }
            }
        });
        return api.post('/blogs', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },

    updateBlog: (id, blogData) => {
        const formData = new FormData();
        Object.keys(blogData).forEach(key => {
            if (blogData[key] !== null && blogData[key] !== undefined) {
                if (Array.isArray(blogData[key])) {
                    blogData[key].forEach(item => formData.append(key, item));
                } else {
                    formData.append(key, blogData[key]);
                }
            }
        });
        return api.put(`/blogs/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },

    deleteBlog: (id) => api.delete(`/blogs/${id}`),

    // User's blogs
    getUserBlogs: (params = {}) => {
        const searchParams = new URLSearchParams();
        Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
                searchParams.append(key, params[key]);
            }
        });
        return api.get(`/blogs/user/me?${searchParams.toString()}`);
    },

    // Blog interactions
    likeBlog: (id) => api.post(`/blogs/${id}/like`),

    addComment: (id, commentData) => api.post(`/blogs/${id}/comments`, commentData),
};

// User API
export const userAPI = {
    getProfile: () => api.get('/auth/me'), // Use auth endpoint for current user profile
    getUserProfile: (id) => api.get(`/users/${id}`),
    getUserBlogs: (id, params = {}) => {
        const searchParams = new URLSearchParams();
        Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
                searchParams.append(key, params[key]);
            }
        });
        return api.get(`/users/${id}/blogs?${searchParams.toString()}`);
    },
};

// Admin API
export const adminAPI = {
    // Dashboard stats
    getStats: () => api.get('/admin/stats'),

    // Blog management
    getBlogs: (params = {}) => {
        const searchParams = new URLSearchParams();
        Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
                searchParams.append(key, params[key]);
            }
        });
        return api.get(`/admin/blogs?${searchParams.toString()}`);
    },

    approveBlog: (id) => api.put(`/admin/blogs/${id}/approve`),

    rejectBlog: (id, reason) => api.put(`/admin/blogs/${id}/reject`, { rejectionReason: reason }),

    toggleBlogVisibility: (id) => api.put(`/admin/blogs/${id}/toggle-visibility`),

    toggleBlogFeature: (id) => api.put(`/admin/blogs/${id}/toggle-feature`),

    deleteBlog: (id) => api.delete(`/admin/blogs/${id}`),

    // User management
    getUsers: (params = {}) => {
        const searchParams = new URLSearchParams();
        Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
                searchParams.append(key, params[key]);
            }
        });
        return api.get(`/admin/users?${searchParams.toString()}`);
    },

    toggleUserStatus: (id) => api.put(`/admin/users/${id}/toggle-status`),

    changeUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),

    // Comment management
    getComments: (params = {}) => {
        const searchParams = new URLSearchParams();
        Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
                searchParams.append(key, params[key]);
            }
        });
        return api.get(`/admin/comments?${searchParams.toString()}`);
    },

    toggleCommentApproval: (blogId, commentId) =>
        api.put(`/admin/comments/${blogId}/${commentId}/toggle-approval`),
};

// Analytics API
export const analyticsAPI = {
    getBlogAnalytics: (id) => api.get(`/analytics/blog/${id}`),
    getDashboardAnalytics: () => api.get('/analytics/dashboard'),
    getPlatformAnalytics: (period = '30') => api.get(`/analytics/platform?period=${period}`),
};

export default api;
