import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

// Initial state
const initialState = {
    user: null,
    isAuthenticated: false,
    isLoading: true,
    token: localStorage.getItem('token'),
};

// Action types
const actionTypes = {
    SET_LOADING: 'SET_LOADING',
    LOGIN_SUCCESS: 'LOGIN_SUCCESS',
    LOGOUT: 'LOGOUT',
    UPDATE_USER: 'UPDATE_USER',
    AUTH_ERROR: 'AUTH_ERROR',
};

// Reducer
const authReducer = (state, action) => {
    switch (action.type) {
        case actionTypes.SET_LOADING:
            return {
                ...state,
                isLoading: action.payload,
            };

        case actionTypes.LOGIN_SUCCESS:
            localStorage.setItem('token', action.payload.token);
            return {
                ...state,
                user: action.payload.user,
                token: action.payload.token,
                isAuthenticated: true,
                isLoading: false,
            };

        case actionTypes.UPDATE_USER:
            return {
                ...state,
                user: action.payload,
            };

        case actionTypes.LOGOUT:
            localStorage.removeItem('token');
            return {
                ...state,
                user: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
            };

        case actionTypes.AUTH_ERROR:
            localStorage.removeItem('token');
            return {
                ...state,
                user: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
            };

        default:
            return state;
    }
};

// Create context
const AuthContext = createContext();

// Provider component
export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, initialState);

    // Check if user is authenticated on app load
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');

            if (!token) {
                dispatch({ type: actionTypes.SET_LOADING, payload: false });
                return;
            }

            try {
                const response = await authAPI.getProfile();
                dispatch({
                    type: actionTypes.LOGIN_SUCCESS,
                    payload: {
                        user: response.data.user,
                        token,
                    },
                });
            } catch (error) {
                console.error('Auth check failed:', error);
                dispatch({ type: actionTypes.AUTH_ERROR });
            }
        };

        checkAuth();
    }, []);

    // Login function
    const login = async (credentials) => {
        try {
            dispatch({ type: actionTypes.SET_LOADING, payload: true });
            const response = await authAPI.login(credentials);

            dispatch({
                type: actionTypes.LOGIN_SUCCESS,
                payload: response.data,
            });

            toast.success(`Welcome back, ${response.data.user.name}!`);
            return { success: true };
        } catch (error) {
            dispatch({ type: actionTypes.SET_LOADING, payload: false });
            const message = error.response?.data?.message || 'Login failed';
            toast.error(message);
            return { success: false, message };
        }
    };

    // Register function
    const register = async (userData) => {
        try {
            dispatch({ type: actionTypes.SET_LOADING, payload: true });
            const response = await authAPI.register(userData);

            dispatch({
                type: actionTypes.LOGIN_SUCCESS,
                payload: response.data,
            });

            toast.success(`Welcome to Super Blogging, ${response.data.user.name}!`);
            return { success: true };
        } catch (error) {
            dispatch({ type: actionTypes.SET_LOADING, payload: false });
            const message = error.response?.data?.message || 'Registration failed';
            toast.error(message);
            return { success: false, message };
        }
    };

    // Logout function
    const logout = async () => {
        try {
            await authAPI.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            dispatch({ type: actionTypes.LOGOUT });
            toast.success('Logged out successfully');
        }
    };

    // Update user profile
    const updateProfile = async (userData) => {
        try {
            const response = await authAPI.updateProfile(userData);
            dispatch({
                type: actionTypes.UPDATE_USER,
                payload: response.data.user,
            });
            toast.success('Profile updated successfully');
            return { success: true, user: response.data.user };
        } catch (error) {
            const message = error.response?.data?.message || 'Profile update failed';
            toast.error(message);
            return { success: false, message };
        }
    };

    // Change password
    const changePassword = async (passwordData) => {
        try {
            await authAPI.changePassword(passwordData);
            toast.success('Password changed successfully');
            return { success: true };
        } catch (error) {
            const message = error.response?.data?.message || 'Password change failed';
            toast.error(message);
            return { success: false, message };
        }
    };

    const value = {
        ...state,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook to use auth context
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;
