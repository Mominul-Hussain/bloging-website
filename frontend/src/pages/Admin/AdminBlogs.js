import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import {
    MagnifyingGlassIcon,
    AdjustmentsHorizontalIcon,
    EyeIcon,
    EyeSlashIcon,
    CheckCircleIcon,
    XCircleIcon,
    ClockIcon,
    TrashIcon,
    StarIcon,
    HeartIcon,
    ChatBubbleLeftIcon,
    UserIcon,
    CalendarIcon
} from '@heroicons/react/24/outline';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { formatRelativeDate, truncateText } from '../../utils/utils';

const AdminBlogs = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const queryClient = useQueryClient();

    // State for filters
    const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
    const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || '');
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
    const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'createdAt');
    const [sortOrder, setSortOrder] = useState(searchParams.get('order') || 'desc');
    const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page')) || 1);
    const [showFilters, setShowFilters] = useState(false);

    // Rejection modal state
    const [rejectionReason, setRejectionReason] = useState('');
    const [showRejectionModal, setShowRejectionModal] = useState(false);
    const [blogToReject, setBlogToReject] = useState(null);

    // Available filters
    const statusOptions = [
        { value: '', label: 'All Status' },
        { value: 'pending', label: 'Pending' },
        { value: 'approved', label: 'Published' },
        { value: 'rejected', label: 'Rejected' },
        { value: 'hidden', label: 'Hidden' }
    ];

    const categories = [
        'Technology', 'Programming', 'Web Development', 'Mobile Development',
        'Data Science', 'AI/ML', 'DevOps', 'Design', 'Business', 'Career',
        'Tutorial', 'News', 'Other'
    ];

    // Build query parameters
    const buildQuery = () => {
        const query = {
            page: currentPage,
            limit: 15
        };

        if (searchTerm.trim()) query.search = searchTerm.trim();
        if (selectedStatus) query.status = selectedStatus;
        if (selectedCategory) query.category = selectedCategory;
        query.sort = sortBy;
        query.order = sortOrder;

        return query;
    };

    // Fetch blogs
    const { data: blogsData, isLoading, refetch } = useQuery(
        ['admin-blogs', buildQuery()],
        () => adminAPI.getBlogs(buildQuery()),
        {
            keepPreviousData: true,
            staleTime: 2 * 60 * 1000
        }
    );

    // Mutations
    const approveBlogMutation = useMutation(adminAPI.approveBlog, {
        onSuccess: () => {
            queryClient.invalidateQueries('admin-blogs');
            queryClient.invalidateQueries('admin-stats');
        }
    });

    const rejectBlogMutation = useMutation(
        ({ id, reason }) => adminAPI.rejectBlog(id, reason),
        {
            onSuccess: () => {
                queryClient.invalidateQueries('admin-blogs');
                queryClient.invalidateQueries('admin-stats');
                setShowRejectionModal(false);
                setRejectionReason('');
                setBlogToReject(null);
            }
        }
    );

    const toggleVisibilityMutation = useMutation(adminAPI.toggleBlogVisibility, {
        onSuccess: () => {
            queryClient.invalidateQueries('admin-blogs');
        }
    });

    const toggleFeatureMutation = useMutation(adminAPI.toggleBlogFeature, {
        onSuccess: () => {
            queryClient.invalidateQueries('admin-blogs');
        }
    });

    const deleteBlogMutation = useMutation(adminAPI.deleteBlog, {
        onSuccess: () => {
            queryClient.invalidateQueries('admin-blogs');
            queryClient.invalidateQueries('admin-stats');
        }
    });

    // Event handlers
    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        updateUrlParams();
        refetch();
    };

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

    const handleToggleVisibility = (blogId) => {
        toggleVisibilityMutation.mutate(blogId);
    };

    const handleToggleFeature = (blogId) => {
        toggleFeatureMutation.mutate(blogId);
    };

    const handleDeleteBlog = (blogId, title) => {
        if (window.confirm(`Are you sure you want to permanently delete "${truncateText(title, 50)}"?`)) {
            deleteBlogMutation.mutate(blogId);
        }
    };

    // Update URL parameters
    const updateUrlParams = React.useCallback(() => {
        const params = new URLSearchParams();

        if (searchTerm.trim()) params.set('search', searchTerm.trim());
        if (selectedStatus) params.set('status', selectedStatus);
        if (selectedCategory) params.set('category', selectedCategory);
        params.set('sort', sortBy);
        params.set('order', sortOrder);
        if (currentPage > 1) params.set('page', currentPage.toString());

        setSearchParams(params);
    }, [searchTerm, selectedStatus, selectedCategory, sortBy, sortOrder, currentPage, setSearchParams]);

    // Update URL when filters change
    React.useEffect(() => {
        updateUrlParams();
    }, [updateUrlParams]);

    // Reset page when filters change
    React.useEffect(() => {
        if (currentPage !== 1) {
            setCurrentPage(1);
        }
    }, [searchTerm, selectedStatus, selectedCategory, sortBy, sortOrder, currentPage]); const getStatusIcon = (status) => {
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
                return null;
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

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Blog Management</h1>
                            {blogsData && (
                                <p className="text-gray-600 mt-1">
                                    {blogsData.data.pagination.total} blog{blogsData.data.pagination.total !== 1 ? 's' : ''} found
                                </p>
                            )}
                        </div>

                        <Link
                            to="/admin"
                            className="inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>

                    {/* Search and Filter Controls */}
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                        {/* Search */}
                        <form onSubmit={handleSearch} className="flex-1 max-w-lg">
                            <div className="relative">
                                <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search blogs by title, content, or author..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent w-full"
                                />
                            </div>
                        </form>

                        {/* Filter Toggle */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:ring-2 focus:ring-primary-500"
                        >
                            <AdjustmentsHorizontalIcon className="h-5 w-5 mr-2" />
                            Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Filters Panel */}
            {showFilters && (
                <div className="bg-white border-b border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {/* Status Filter */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                                <select
                                    value={selectedStatus}
                                    onChange={(e) => setSelectedStatus(e.target.value)}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                >
                                    {statusOptions.map(option => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Category Filter */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                >
                                    <option value="">All Categories</option>
                                    {categories.map(category => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Sort By */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                >
                                    <option value="createdAt">Created Date</option>
                                    <option value="publishedAt">Published Date</option>
                                    <option value="title">Title</option>
                                    <option value="views">Views</option>
                                </select>
                            </div>

                            {/* Sort Order */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Order</label>
                                <select
                                    value={sortOrder}
                                    onChange={(e) => setSortOrder(e.target.value)}
                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                                >
                                    <option value="desc">Newest First</option>
                                    <option value="asc">Oldest First</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {isLoading ? (
                    <div className="flex justify-center py-12">
                        <LoadingSpinner size="large" />
                    </div>
                ) : !blogsData?.data?.data?.length ? (
                    <div className="text-center py-12">
                        <MagnifyingGlassIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No blogs found</h3>
                        <p className="text-gray-600">Try adjusting your filters to find more results.</p>
                    </div>
                ) : (
                    <>
                        {/* Blogs List */}
                        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                            <div className="divide-y divide-gray-200">
                                {blogsData.data.data.map((blog) => (
                                    <div key={blog._id} className="p-6 hover:bg-gray-50 transition-colors">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                {/* Header Info */}
                                                <div className="flex items-center space-x-3 mb-3">
                                                    {getStatusIcon(blog.status)}
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(blog.status)}`}>
                                                        {blog.status}
                                                    </span>
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                        {blog.category}
                                                    </span>
                                                    {blog.isFeatured && (
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                            <StarIcon className="h-3 w-3 mr-1" />
                                                            Featured
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Title */}
                                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                                    <Link
                                                        to={`/blog/${blog.slug}`}
                                                        className="hover:text-primary-600 transition-colors"
                                                    >
                                                        {blog.title}
                                                    </Link>
                                                </h3>

                                                {/* Excerpt */}
                                                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                                    {truncateText(blog.excerpt, 200)}
                                                </p>

                                                {/* Rejection Reason */}
                                                {blog.status === 'rejected' && blog.rejectionReason && (
                                                    <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-3">
                                                        <p className="text-sm text-red-800">
                                                            <strong>Rejection Reason:</strong> {blog.rejectionReason}
                                                        </p>
                                                    </div>
                                                )}

                                                {/* Meta Info */}
                                                <div className="flex items-center justify-between text-sm text-gray-500">
                                                    <div className="flex items-center space-x-4">
                                                        <div className="flex items-center">
                                                            <UserIcon className="h-4 w-4 mr-1" />
                                                            {blog.author.name} ({blog.author.email})
                                                        </div>
                                                        <div className="flex items-center">
                                                            <CalendarIcon className="h-4 w-4 mr-1" />
                                                            {formatRelativeDate(blog.createdAt)}
                                                        </div>
                                                        {blog.publishedAt && (
                                                            <div>
                                                                Published {formatRelativeDate(blog.publishedAt)}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex items-center space-x-4">
                                                        <span className="flex items-center">
                                                            <EyeIcon className="h-4 w-4 mr-1" />
                                                            {blog.views}
                                                        </span>
                                                        <span className="flex items-center">
                                                            <HeartIcon className="h-4 w-4 mr-1" />
                                                            {blog.likeCount}
                                                        </span>
                                                        <span className="flex items-center">
                                                            <ChatBubbleLeftIcon className="h-4 w-4 mr-1" />
                                                            {blog.commentCount}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex flex-col space-y-2 ml-6">
                                                {blog.status === 'pending' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleApproveBlog(blog._id)}
                                                            disabled={approveBlogMutation.isLoading}
                                                            className="inline-flex items-center justify-center px-3 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 text-sm min-w-[80px]"
                                                        >
                                                            <CheckCircleIcon className="h-4 w-4 mr-1" />
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleRejectBlog(blog)}
                                                            disabled={rejectBlogMutation.isLoading}
                                                            className="inline-flex items-center justify-center px-3 py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 text-sm min-w-[80px]"
                                                        >
                                                            <XCircleIcon className="h-4 w-4 mr-1" />
                                                            Reject
                                                        </button>
                                                    </>
                                                )}

                                                {(blog.status === 'approved' || blog.status === 'hidden') && (
                                                    <button
                                                        onClick={() => handleToggleVisibility(blog._id)}
                                                        disabled={toggleVisibilityMutation.isLoading}
                                                        className={`inline-flex items-center justify-center px-3 py-1.5 rounded-md transition-colors disabled:opacity-50 text-sm min-w-[80px] ${blog.status === 'hidden'
                                                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                                                            : 'bg-gray-600 text-white hover:bg-gray-700'
                                                            }`}
                                                    >
                                                        {blog.status === 'hidden' ? (
                                                            <>
                                                                <EyeIcon className="h-4 w-4 mr-1" />
                                                                Show
                                                            </>
                                                        ) : (
                                                            <>
                                                                <EyeSlashIcon className="h-4 w-4 mr-1" />
                                                                Hide
                                                            </>
                                                        )}
                                                    </button>
                                                )}

                                                {blog.status === 'approved' && (
                                                    <button
                                                        onClick={() => handleToggleFeature(blog._id)}
                                                        disabled={toggleFeatureMutation.isLoading}
                                                        className={`inline-flex items-center justify-center px-3 py-1.5 rounded-md transition-colors disabled:opacity-50 text-sm min-w-[80px] ${blog.isFeatured
                                                            ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                                                            : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                                                            }`}
                                                    >
                                                        <StarIcon className="h-4 w-4 mr-1" />
                                                        {blog.isFeatured ? 'Unfeature' : 'Feature'}
                                                    </button>
                                                )}

                                                <Link
                                                    to={`/blog/${blog.slug}`}
                                                    className="inline-flex items-center justify-center px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm min-w-[80px]"
                                                >
                                                    <EyeIcon className="h-4 w-4 mr-1" />
                                                    View
                                                </Link>

                                                <button
                                                    onClick={() => handleDeleteBlog(blog._id, blog.title)}
                                                    disabled={deleteBlogMutation.isLoading}
                                                    className="inline-flex items-center justify-center px-3 py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 text-sm min-w-[80px]"
                                                >
                                                    <TrashIcon className="h-4 w-4 mr-1" />
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Pagination */}
                        {blogsData.data.pagination.pages > 1 && (
                            <div className="flex justify-center items-center space-x-2 mt-8">
                                <button
                                    onClick={() => setCurrentPage(currentPage - 1)}
                                    disabled={!blogsData.data.pagination.hasPrev}
                                    className="px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Previous
                                </button>

                                <div className="flex space-x-1">
                                    {Array.from({ length: Math.min(5, blogsData.data.pagination.pages) }, (_, i) => {
                                        const pageNum = Math.max(1, Math.min(
                                            blogsData.data.pagination.pages - 4,
                                            currentPage - 2
                                        )) + i;

                                        if (pageNum > blogsData.data.pagination.pages) return null;

                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => setCurrentPage(pageNum)}
                                                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${pageNum === currentPage
                                                    ? 'bg-primary-600 text-white'
                                                    : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                                                    }`}
                                            >
                                                {pageNum}
                                            </button>
                                        );
                                    })}
                                </div>

                                <button
                                    onClick={() => setCurrentPage(currentPage + 1)}
                                    disabled={!blogsData.data.pagination.hasNext}
                                    className="px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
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

export default AdminBlogs;
