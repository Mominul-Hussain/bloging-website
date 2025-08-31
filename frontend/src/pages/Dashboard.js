import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
    PlusIcon,
    EyeIcon,
    HeartIcon,
    ChatBubbleLeftIcon,
    PencilSquareIcon,
    TrashIcon,
    ClockIcon,
    CheckCircleIcon,
    XCircleIcon,
    EyeSlashIcon,
    DocumentTextIcon,
    ChartBarIcon,
    UserIcon
} from '@heroicons/react/24/outline';
import { userAPI, blogAPI } from '../services/api';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { formatRelativeDate, truncateText } from '../utils/utils';
import { useAuth } from '../contexts/AuthContext';

const Dashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');
    const [selectedStatus, setSelectedStatus] = useState('all');

    // Fetch user's blogs
    const { data: userBlogs, isLoading: blogsLoading, refetch: refetchBlogs } = useQuery(
        ['user-blogs', selectedStatus],
        () => blogAPI.getUserBlogs({
            status: selectedStatus === 'all' ? undefined : selectedStatus,
            limit: 50
        }),
        { staleTime: 2 * 60 * 1000 }
    );

    // Fetch user profile stats
    const { data: userStats, isLoading: statsLoading } = useQuery(
        'user-stats',
        () => userAPI.getProfile(),
        { staleTime: 5 * 60 * 1000 }
    );

    const handleDeleteBlog = async (blogId) => {
        if (window.confirm('Are you sure you want to delete this blog?')) {
            try {
                await blogAPI.deleteBlog(blogId);
                refetchBlogs();
            } catch (error) {
                console.error('Error deleting blog:', error);
            }
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'pending':
                return <ClockIcon className="h-4 w-4 text-yellow-500" />;
            case 'approved':
                return <CheckCircleIcon className="h-4 w-4 text-green-500" />;
            case 'rejected':
                return <XCircleIcon className="h-4 w-4 text-red-500" />;
            case 'hidden':
                return <EyeSlashIcon className="h-4 w-4 text-gray-500" />;
            default:
                return <DocumentTextIcon className="h-4 w-4 text-gray-400" />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'approved':
                return 'bg-green-100 text-green-800';
            case 'rejected':
                return 'bg-red-100 text-red-800';
            case 'hidden':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    // Calculate blog statistics
    const blogStats = userBlogs?.data?.data ? {
        total: userBlogs.data.data.length,
        pending: userBlogs.data.data.filter(blog => blog.status === 'pending').length,
        approved: userBlogs.data.data.filter(blog => blog.status === 'approved').length,
        rejected: userBlogs.data.data.filter(blog => blog.status === 'rejected').length,
        hidden: userBlogs.data.data.filter(blog => blog.status === 'hidden').length,
        totalViews: userBlogs.data.data.reduce((sum, blog) => sum + blog.views, 0),
        totalLikes: userBlogs.data.data.reduce((sum, blog) => sum + blog.likeCount, 0),
        totalComments: userBlogs.data.data.reduce((sum, blog) => sum + blog.commentCount, 0),
    } : null;

    const tabs = [
        { id: 'overview', name: 'Overview', icon: ChartBarIcon },
        { id: 'blogs', name: 'My Blogs', icon: DocumentTextIcon },
        { id: 'profile', name: 'Profile', icon: UserIcon },
    ];

    const statusFilters = [
        { id: 'all', name: 'All', count: blogStats?.total },
        { id: 'pending', name: 'Pending', count: blogStats?.pending },
        { id: 'approved', name: 'Published', count: blogStats?.approved },
        { id: 'rejected', name: 'Rejected', count: blogStats?.rejected },
        { id: 'hidden', name: 'Hidden', count: blogStats?.hidden },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between py-6">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Welcome back, {user?.name}!
                            </h1>
                            <p className="text-gray-600 mt-1">
                                Manage your blog posts and track your progress
                            </p>
                        </div>
                        <Link
                            to="/create-blog"
                            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                        >
                            <PlusIcon className="h-5 w-5 mr-2" />
                            New Blog
                        </Link>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex space-x-8">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center py-4 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id
                                    ? 'border-primary-500 text-primary-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                <tab.icon className="h-5 w-5 mr-2" />
                                {tab.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Stats Cards */}
                        {statsLoading || blogsLoading ? (
                            <div className="flex justify-center py-12">
                                <LoadingSpinner size="large" />
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    <div className="bg-white rounded-lg shadow-sm p-6">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <DocumentTextIcon className="h-8 w-8 text-blue-600" />
                                            </div>
                                            <div className="ml-4">
                                                <p className="text-sm font-medium text-gray-600">Total Blogs</p>
                                                <p className="text-2xl font-semibold text-gray-900">{blogStats?.total || 0}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-sm p-6">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <EyeIcon className="h-8 w-8 text-green-600" />
                                            </div>
                                            <div className="ml-4">
                                                <p className="text-sm font-medium text-gray-600">Total Views</p>
                                                <p className="text-2xl font-semibold text-gray-900">{blogStats?.totalViews || 0}</p>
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
                                                <p className="text-2xl font-semibold text-gray-900">{blogStats?.totalLikes || 0}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-sm p-6">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0">
                                                <ChatBubbleLeftIcon className="h-8 w-8 text-purple-600" />
                                            </div>
                                            <div className="ml-4">
                                                <p className="text-sm font-medium text-gray-600">Total Comments</p>
                                                <p className="text-2xl font-semibold text-gray-900">{blogStats?.totalComments || 0}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Blog Status Breakdown */}
                                <div className="bg-white rounded-lg shadow-sm p-6">
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">Blog Status Breakdown</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <div className="text-center">
                                            <div className="text-2xl font-semibold text-yellow-600">{blogStats?.pending || 0}</div>
                                            <div className="text-sm text-gray-600">Pending Review</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-2xl font-semibold text-green-600">{blogStats?.approved || 0}</div>
                                            <div className="text-sm text-gray-600">Published</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-2xl font-semibold text-red-600">{blogStats?.rejected || 0}</div>
                                            <div className="text-sm text-gray-600">Rejected</div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-2xl font-semibold text-gray-600">{blogStats?.hidden || 0}</div>
                                            <div className="text-sm text-gray-600">Hidden</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Recent Blogs */}
                                <div className="bg-white rounded-lg shadow-sm">
                                    <div className="px-6 py-4 border-b border-gray-200">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-lg font-medium text-gray-900">Recent Blogs</h3>
                                            <button
                                                onClick={() => setActiveTab('blogs')}
                                                className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                                            >
                                                View All
                                            </button>
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        {userBlogs?.data?.data?.slice(0, 5).map((blog) => (
                                            <div key={blog._id} className="flex items-center space-x-4 py-4 border-b border-gray-100 last:border-b-0">
                                                <div className="flex-shrink-0">
                                                    {getStatusIcon(blog.status)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <Link
                                                        to={`/blog/${blog.slug}`}
                                                        className="text-sm font-medium text-gray-900 hover:text-primary-600 transition-colors"
                                                    >
                                                        {truncateText(blog.title, 60)}
                                                    </Link>
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        {formatRelativeDate(blog.createdAt)} • {blog.views} views
                                                    </p>
                                                </div>
                                                <div>
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(blog.status)}`}>
                                                        {blog.status}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                        {(!userBlogs?.data?.data || userBlogs.data.data.length === 0) && (
                                            <div className="text-center py-8">
                                                <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                                <p className="text-gray-600 mb-4">You haven't created any blogs yet.</p>
                                                <Link
                                                    to="/create-blog"
                                                    className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                                                >
                                                    <PlusIcon className="h-4 w-4 mr-2" />
                                                    Create Your First Blog
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Blogs Tab */}
                {activeTab === 'blogs' && (
                    <div className="space-y-6">
                        {/* Status Filter */}
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <div className="flex flex-wrap gap-2">
                                {statusFilters.map((filter) => (
                                    <button
                                        key={filter.id}
                                        onClick={() => setSelectedStatus(filter.id)}
                                        className={`inline-flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${selectedStatus === filter.id
                                            ? 'bg-primary-100 text-primary-800 border border-primary-200'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        {filter.name}
                                        {filter.count !== undefined && (
                                            <span className="ml-2 text-xs bg-white rounded-full px-2 py-0.5">
                                                {filter.count}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Blogs List */}
                        <div className="bg-white rounded-lg shadow-sm">
                            {blogsLoading ? (
                                <div className="flex justify-center py-12">
                                    <LoadingSpinner size="large" />
                                </div>
                            ) : !userBlogs?.data?.data?.length ? (
                                <div className="text-center py-12">
                                    <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                    <p className="text-gray-600 mb-4">
                                        {selectedStatus === 'all'
                                            ? "You haven't created any blogs yet."
                                            : `No ${selectedStatus} blogs found.`
                                        }
                                    </p>
                                    {selectedStatus === 'all' && (
                                        <Link
                                            to="/create-blog"
                                            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                                        >
                                            <PlusIcon className="h-4 w-4 mr-2" />
                                            Create Your First Blog
                                        </Link>
                                    )}
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-200">
                                    {userBlogs.data.data.map((blog) => (
                                        <div key={blog._id} className="p-6 hover:bg-gray-50 transition-colors">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center space-x-3 mb-2">
                                                        {getStatusIcon(blog.status)}
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(blog.status)}`}>
                                                            {blog.status}
                                                        </span>
                                                        <span className="text-xs text-gray-500">{blog.category}</span>
                                                    </div>

                                                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                                                        <Link
                                                            to={`/blog/${blog.slug}`}
                                                            className="hover:text-primary-600 transition-colors"
                                                        >
                                                            {blog.title}
                                                        </Link>
                                                    </h3>

                                                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                                        {truncateText(blog.excerpt, 200)}
                                                    </p>

                                                    {blog.status === 'rejected' && blog.rejectionReason && (
                                                        <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-3">
                                                            <p className="text-sm text-red-800">
                                                                <strong>Rejection Reason:</strong> {blog.rejectionReason}
                                                            </p>
                                                        </div>
                                                    )}

                                                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                                                        <span className="flex items-center">
                                                            <EyeIcon className="h-4 w-4 mr-1" />
                                                            {blog.views} views
                                                        </span>
                                                        <span className="flex items-center">
                                                            <HeartIcon className="h-4 w-4 mr-1" />
                                                            {blog.likeCount} likes
                                                        </span>
                                                        <span className="flex items-center">
                                                            <ChatBubbleLeftIcon className="h-4 w-4 mr-1" />
                                                            {blog.commentCount} comments
                                                        </span>
                                                        <span>
                                                            Created {formatRelativeDate(blog.createdAt)}
                                                        </span>
                                                        {blog.publishedAt && (
                                                            <span>
                                                                Published {formatRelativeDate(blog.publishedAt)}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex items-center space-x-2 ml-4">
                                                    <Link
                                                        to={`/edit-blog/${blog._id}`}
                                                        className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                                                        title="Edit blog"
                                                    >
                                                        <PencilSquareIcon className="h-4 w-4" />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDeleteBlog(blog._id)}
                                                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                                                        title="Delete blog"
                                                    >
                                                        <TrashIcon className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-medium text-gray-900">Profile Information</h3>
                            <Link
                                to="/profile"
                                className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                            >
                                Edit Profile
                            </Link>
                        </div>

                        {statsLoading ? (
                            <div className="flex justify-center py-8">
                                <LoadingSpinner />
                            </div>
                        ) : userStats?.data ? (
                            <div className="space-y-4">
                                <div className="flex items-center space-x-4">
                                    {userStats.data.avatar ? (
                                        <img
                                            src={userStats.data.avatar}
                                            alt={userStats.data.name}
                                            className="w-16 h-16 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center">
                                            <span className="text-white text-xl font-medium">
                                                {userStats.data.name.charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                    )}
                                    <div>
                                        <h4 className="text-xl font-semibold text-gray-900">{userStats.data.name}</h4>
                                        <p className="text-gray-600">{userStats.data.email}</p>
                                        {userStats.data.bio && (
                                            <p className="text-gray-700 mt-2">{userStats.data.bio}</p>
                                        )}
                                    </div>
                                </div>

                                {userStats.data.socialLinks && Object.keys(userStats.data.socialLinks).length > 0 && (
                                    <div>
                                        <h5 className="text-sm font-medium text-gray-900 mb-2">Social Links</h5>
                                        <div className="space-y-1">
                                            {Object.entries(userStats.data.socialLinks).map(([platform, url]) => (
                                                url && (
                                                    <a
                                                        key={platform}
                                                        href={url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="block text-primary-600 hover:text-primary-800 text-sm"
                                                    >
                                                        {platform.charAt(0).toUpperCase() + platform.slice(1)}: {url}
                                                    </a>
                                                )
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="pt-4 border-t border-gray-200">
                                    <p className="text-sm text-gray-600">
                                        Member since {formatRelativeDate(userStats.data.createdAt)}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-600">Failed to load profile information.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
