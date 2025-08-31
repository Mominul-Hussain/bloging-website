import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import {
    UsersIcon,
    DocumentTextIcon,
    EyeIcon,
    HeartIcon,
    ChatBubbleLeftIcon,
    ClockIcon,
    CheckCircleIcon,
    XCircleIcon,
    ArrowTrendingUpIcon,
    AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { formatRelativeDate, truncateText, formatNumber } from '../../utils/utils';

const AdminDashboard = () => {
    const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
    const [rejectionReason, setRejectionReason] = useState('');
    const [showRejectionModal, setShowRejectionModal] = useState(false);
    const [blogToReject, setBlogToReject] = useState(null);

    const queryClient = useQueryClient();

    // Fetch admin stats
    const { data: stats, isLoading: statsLoading } = useQuery(
        'admin-stats',
        adminAPI.getStats,
        { staleTime: 5 * 60 * 1000 }
    );

    // Fetch pending blogs for quick review
    const { data: pendingBlogs, isLoading: pendingLoading } = useQuery(
        'pending-blogs',
        () => adminAPI.getBlogs({ status: 'pending', limit: 10 }),
        { staleTime: 2 * 60 * 1000 }
    );

    // Approve blog mutation
    const approveBlogMutation = useMutation(adminAPI.approveBlog, {
        onSuccess: () => {
            queryClient.invalidateQueries('pending-blogs');
            queryClient.invalidateQueries('admin-stats');
        }
    });

    // Reject blog mutation
    const rejectBlogMutation = useMutation(
        ({ id, reason }) => adminAPI.rejectBlog(id, reason),
        {
            onSuccess: () => {
                queryClient.invalidateQueries('pending-blogs');
                queryClient.invalidateQueries('admin-stats');
                setShowRejectionModal(false);
                setRejectionReason('');
                setBlogToReject(null);
            }
        }
    );

    const handleApproveBlog = (blogId) => {
        approveBlogMutation.mutate(blogId);
    };

    const handleRejectBlog = (blog) => {
        setBlogToReject(blog);
        setShowRejectionModal(true);
    };

    const confirmRejection = () => {
        if (blogToReject && rejectionReason.trim()) {
            rejectBlogMutation.mutate({
                id: blogToReject._id,
                reason: rejectionReason.trim()
            });
        }
    };

    // Time range options
    const timeRanges = [
        { value: '7d', label: 'Last 7 days' },
        { value: '30d', label: 'Last 30 days' },
        { value: '90d', label: 'Last 90 days' },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                            <p className="text-gray-600 mt-1">Monitor and manage your blog platform</p>
                        </div>
                        <div className="flex items-center space-x-4">
                            <select
                                value={selectedTimeRange}
                                onChange={(e) => setSelectedTimeRange(e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 text-sm"
                            >
                                {timeRanges.map(range => (
                                    <option key={range.value} value={range.value}>
                                        {range.label}
                                    </option>
                                ))}
                            </select>
                            <Link
                                to="/admin/blogs"
                                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                            >
                                <AdjustmentsHorizontalIcon className="h-4 w-4 mr-2" />
                                Manage Blogs
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {statsLoading ? (
                    <div className="flex justify-center py-12">
                        <LoadingSpinner size="large" />
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Overview Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="bg-white rounded-lg shadow-sm p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <UsersIcon className="h-8 w-8 text-blue-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total Users</p>
                                        <p className="text-2xl font-semibold text-gray-900">
                                            {formatNumber(stats?.data?.overview?.totalUsers || 0)}
                                        </p>
                                        <p className="text-sm text-green-600 mt-1">
                                            +{formatNumber(stats?.data?.recentActivity?.newUsers || 0)} this week
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg shadow-sm p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <DocumentTextIcon className="h-8 w-8 text-green-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total Blogs</p>
                                        <p className="text-2xl font-semibold text-gray-900">
                                            {formatNumber(stats?.data?.overview?.totalBlogs || 0)}
                                        </p>
                                        <p className="text-sm text-green-600 mt-1">
                                            +{formatNumber(stats?.data?.recentActivity?.newBlogs || 0)} this week
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg shadow-sm p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <EyeIcon className="h-8 w-8 text-purple-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total Views</p>
                                        <p className="text-2xl font-semibold text-gray-900">
                                            {formatNumber(stats?.data?.overview?.totalViews || 0)}
                                        </p>
                                        <div className="flex items-center mt-1">
                                            <ArrowTrendingUpIcon className="h-3 w-3 text-green-500 mr-1" />
                                            <p className="text-sm text-green-600">+12.5% vs last week</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg shadow-sm p-6">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0">
                                        <HeartIcon className="h-8 w-8 text-red-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total Likes</p>
                                        <p className="text-2xl font-semibold text-gray-900">
                                            {formatNumber(stats?.data?.overview?.totalLikes || 0)}
                                        </p>
                                        <div className="flex items-center mt-1">
                                            <ArrowTrendingUpIcon className="h-3 w-3 text-green-500 mr-1" />
                                            <p className="text-sm text-green-600">+8.2% vs last week</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Blog Status Overview */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="bg-white rounded-lg shadow-sm p-6">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Blog Status Overview</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <ClockIcon className="h-5 w-5 text-yellow-500 mr-2" />
                                            <span className="text-sm font-medium text-gray-700">Pending Review</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="text-xl font-semibold text-yellow-600">
                                                {stats?.data?.overview?.pendingBlogs || 0}
                                            </span>
                                            {stats?.data?.overview?.pendingBlogs > 0 && (
                                                <Link
                                                    to="/admin/blogs?status=pending"
                                                    className="ml-2 text-sm text-primary-600 hover:text-primary-800"
                                                >
                                                    Review →
                                                </Link>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
                                            <span className="text-sm font-medium text-gray-700">Published</span>
                                        </div>
                                        <span className="text-xl font-semibold text-green-600">
                                            {stats?.data?.overview?.approvedBlogs || 0}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <XCircleIcon className="h-5 w-5 text-red-500 mr-2" />
                                            <span className="text-sm font-medium text-gray-700">Rejected</span>
                                        </div>
                                        <span className="text-xl font-semibold text-red-600">
                                            {stats?.data?.overview?.rejectedBlogs || 0}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg shadow-sm p-6">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Top Authors</h3>
                                <div className="space-y-4">
                                    {stats?.data?.topAuthors?.map((author, index) => (
                                        <div key={author._id} className="flex items-center space-x-3">
                                            <div className="flex-shrink-0">
                                                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                                                    <span className="text-primary-600 font-semibold text-sm">
                                                        #{index + 1}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">
                                                    {author.author.name}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {author.blogCount} blogs • {formatNumber(author.totalViews)} views
                                                </p>
                                            </div>
                                            <div className="flex-shrink-0">
                                                {author.author.avatar ? (
                                                    <img
                                                        src={author.author.avatar}
                                                        alt={author.author.name}
                                                        className="w-8 h-8 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                                                        <span className="text-white text-sm font-medium">
                                                            {author.author.name.charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                    {(!stats?.data?.topAuthors || stats.data.topAuthors.length === 0) && (
                                        <p className="text-gray-500 text-sm">No author data available yet.</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Pending Blogs for Quick Review */}
                        <div className="bg-white rounded-lg shadow-sm">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-medium text-gray-900">
                                        Pending Blog Reviews
                                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                            {pendingBlogs?.data?.pagination?.total || 0}
                                        </span>
                                    </h3>
                                    <Link
                                        to="/admin/blogs?status=pending"
                                        className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                                    >
                                        View All
                                    </Link>
                                </div>
                            </div>

                            <div className="p-6">
                                {pendingLoading ? (
                                    <div className="flex justify-center py-8">
                                        <LoadingSpinner />
                                    </div>
                                ) : !pendingBlogs?.data?.data?.length ? (
                                    <div className="text-center py-8">
                                        <CheckCircleIcon className="h-12 w-12 text-green-400 mx-auto mb-4" />
                                        <p className="text-gray-600">All caught up! No blogs pending review.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {pendingBlogs.data.data.map((blog) => (
                                            <div key={blog._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center space-x-2 mb-2">
                                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                                {blog.category}
                                                            </span>
                                                            <span className="text-xs text-gray-500">
                                                                by {blog.author.name}
                                                            </span>
                                                            <span className="text-xs text-gray-500">
                                                                {formatRelativeDate(blog.createdAt)}
                                                            </span>
                                                        </div>

                                                        <h4 className="text-lg font-medium text-gray-900 mb-2">
                                                            <Link
                                                                to={`/blog/${blog.slug}`}
                                                                className="hover:text-primary-600 transition-colors"
                                                            >
                                                                {blog.title}
                                                            </Link>
                                                        </h4>

                                                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                                            {truncateText(blog.excerpt, 150)}
                                                        </p>

                                                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                                                            <span>{blog.readTime} min read</span>
                                                            <span>{blog.views} views</span>
                                                            <span>Author: {blog.author.email}</span>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col space-y-2 ml-4">
                                                        <button
                                                            onClick={() => handleApproveBlog(blog._id)}
                                                            disabled={approveBlogMutation.isLoading}
                                                            className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                                                        >
                                                            <CheckCircleIcon className="h-4 w-4 mr-1" />
                                                            Approve
                                                        </button>

                                                        <button
                                                            onClick={() => handleRejectBlog(blog)}
                                                            disabled={rejectBlogMutation.isLoading}
                                                            className="inline-flex items-center px-3 py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                                                        >
                                                            <XCircleIcon className="h-4 w-4 mr-1" />
                                                            Reject
                                                        </button>

                                                        <Link
                                                            to={`/blog/${blog.slug}`}
                                                            className="inline-flex items-center justify-center px-3 py-1.5 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm"
                                                        >
                                                            <EyeIcon className="h-4 w-4 mr-1" />
                                                            Preview
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Link
                                to="/admin/blogs"
                                className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-center">
                                    <DocumentTextIcon className="h-8 w-8 text-blue-600 mr-3" />
                                    <div>
                                        <h4 className="font-medium text-gray-900">Manage Blogs</h4>
                                        <p className="text-sm text-gray-600">Review, approve, or reject blog submissions</p>
                                    </div>
                                </div>
                            </Link>

                            <Link
                                to="/admin/users"
                                className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-center">
                                    <UsersIcon className="h-8 w-8 text-green-600 mr-3" />
                                    <div>
                                        <h4 className="font-medium text-gray-900">Manage Users</h4>
                                        <p className="text-sm text-gray-600">View and manage user accounts</p>
                                    </div>
                                </div>
                            </Link>

                            <Link
                                to="/admin/comments"
                                className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-center">
                                    <ChatBubbleLeftIcon className="h-8 w-8 text-purple-600 mr-3" />
                                    <div>
                                        <h4 className="font-medium text-gray-900">Manage Comments</h4>
                                        <p className="text-sm text-gray-600">Moderate and manage user comments</p>
                                    </div>
                                </div>
                            </Link>
                        </div>
                    </div>
                )}
            </div>

            {/* Rejection Modal */}
            {showRejectionModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-md w-full p-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Reject Blog Post</h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Please provide a reason for rejecting "{truncateText(blogToReject?.title, 50)}":
                        </p>
                        <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 resize-none"
                            rows="4"
                            placeholder="Enter rejection reason..."
                        />
                        <div className="flex justify-end space-x-3 mt-4">
                            <button
                                onClick={() => {
                                    setShowRejectionModal(false);
                                    setRejectionReason('');
                                    setBlogToReject(null);
                                }}
                                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmRejection}
                                disabled={!rejectionReason.trim() || rejectBlogMutation.isLoading}
                                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {rejectBlogMutation.isLoading ? 'Rejecting...' : 'Reject Blog'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
