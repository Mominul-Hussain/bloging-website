import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
    MagnifyingGlassIcon,
    XMarkIcon,
    FireIcon,
    ClockIcon,
    EyeIcon,
    HeartIcon,
    ChatBubbleLeftIcon,
    AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';
import { blogAPI } from '../services/api';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { formatRelativeDate, truncateText } from '../utils/utils';

const BlogList = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    // State for filters
    const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
    const [selectedTags, setSelectedTags] = useState(searchParams.get('tags') ? searchParams.get('tags').split(',') : []);
    const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'publishedAt');
    const [sortOrder, setSortOrder] = useState(searchParams.get('order') || 'desc');
    const [showTrending, setShowTrending] = useState(searchParams.get('trending') === 'true');
    const [showFeatured, setShowFeatured] = useState(searchParams.get('featured') === 'true');
    const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page')) || 1);
    const [showFilters, setShowFilters] = useState(false);

    // Available categories
    const categories = [
        'Technology', 'Programming', 'Web Development', 'Mobile Development',
        'Data Science', 'AI/ML', 'DevOps', 'Design', 'Business', 'Career',
        'Tutorial', 'News', 'Other'
    ];

    // Popular tags (you can fetch these from backend)
    const popularTags = [
        'react', 'javascript', 'python', 'nodejs', 'typescript', 'css',
        'html', 'vue', 'angular', 'docker', 'kubernetes', 'aws', 'mongodb',
        'postgresql', 'git', 'linux', 'machinelearning', 'api', 'backend', 'frontend'
    ];

    // Build query parameters
    const buildQuery = () => {
        const query = {
            page: currentPage,
            limit: 12
        };

        if (searchTerm.trim()) query.search = searchTerm.trim();
        if (selectedCategory) query.category = selectedCategory;
        if (selectedTags.length > 0) query.tags = selectedTags.join(',');
        if (showTrending) query.trending = 'true';
        if (showFeatured) query.featured = 'true';
        if (!showTrending) {
            query.sort = sortBy;
            query.order = sortOrder;
        }

        return query;
    };

    // Fetch blogs
    const { data: blogsData, isLoading, error, refetch } = useQuery(
        ['blogs', buildQuery()],
        () => blogAPI.getBlogs(buildQuery()),
        {
            keepPreviousData: true,
            staleTime: 2 * 60 * 1000, // 2 minutes
        }
    );

    // Update URL when filters change
    useEffect(() => {
        const params = new URLSearchParams();

        if (searchTerm.trim()) params.set('search', searchTerm.trim());
        if (selectedCategory) params.set('category', selectedCategory);
        if (selectedTags.length > 0) params.set('tags', selectedTags.join(','));
        if (showTrending) params.set('trending', 'true');
        if (showFeatured) params.set('featured', 'true');
        if (!showTrending) {
            params.set('sort', sortBy);
            params.set('order', sortOrder);
        }
        if (currentPage > 1) params.set('page', currentPage.toString());

        setSearchParams(params);
    }, [searchTerm, selectedCategory, selectedTags, sortBy, sortOrder, showTrending, showFeatured, currentPage, setSearchParams]);

    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedCategory, selectedTags, sortBy, sortOrder, showTrending, showFeatured]);

    // Handle search
    const handleSearch = (e) => {
        e.preventDefault();
        refetch();
    };

    // Handle filter changes
    const handleCategoryChange = (category) => {
        setSelectedCategory(category === selectedCategory ? '' : category);
    };

    const handleTagToggle = (tag) => {
        setSelectedTags(prev =>
            prev.includes(tag)
                ? prev.filter(t => t !== tag)
                : [...prev, tag]
        );
    };

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedCategory('');
        setSelectedTags([]);
        setShowTrending(false);
        setShowFeatured(false);
        setSortBy('publishedAt');
        setSortOrder('desc');
        setCurrentPage(1);
    };

    const activeFiltersCount =
        (searchTerm.trim() ? 1 : 0) +
        (selectedCategory ? 1 : 0) +
        selectedTags.length +
        (showTrending ? 1 : 0) +
        (showFeatured ? 1 : 0);

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Blogs</h1>
                        <p className="text-gray-600 mb-4">Something went wrong while fetching blogs.</p>
                        <button
                            onClick={() => refetch()}
                            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                        <div className="mb-6 lg:mb-0">
                            <h1 className="text-3xl font-bold text-gray-900">
                                {showTrending ? 'Trending Blogs' :
                                    showFeatured ? 'Featured Blogs' :
                                        selectedCategory ? `${selectedCategory} Blogs` :
                                            searchTerm.trim() ? `Search Results for "${searchTerm}"` :
                                                'All Blogs'}
                            </h1>
                            {blogsData && (
                                <p className="text-gray-600 mt-2">
                                    {blogsData.data.pagination.total} blog{blogsData.data.pagination.total !== 1 ? 's' : ''} found
                                </p>
                            )}
                        </div>

                        {/* Search and Filter Controls */}
                        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                            {/* Search */}
                            <form onSubmit={handleSearch} className="relative">
                                <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search blogs..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent w-full sm:w-64"
                                />
                            </form>

                            {/* Filter Toggle */}
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:ring-2 focus:ring-primary-500"
                            >
                                <AdjustmentsHorizontalIcon className="h-5 w-5 mr-2" />
                                Filters
                                {activeFiltersCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-primary-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                                        {activeFiltersCount}
                                    </span>
                                )}
                            </button>

                            {activeFiltersCount > 0 && (
                                <button
                                    onClick={clearFilters}
                                    className="inline-flex items-center px-4 py-2 text-primary-600 hover:text-primary-800 font-medium"
                                >
                                    <XMarkIcon className="h-4 w-4 mr-1" />
                                    Clear all
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters Panel */}
            {showFilters && (
                <div className="bg-white border-b border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {/* Categories */}
                            <div>
                                <h3 className="text-sm font-medium text-gray-900 mb-3">Category</h3>
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                    {categories.map(category => (
                                        <label key={category} className="flex items-center">
                                            <input
                                                type="radio"
                                                name="category"
                                                checked={selectedCategory === category}
                                                onChange={() => handleCategoryChange(category)}
                                                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                                            />
                                            <span className="ml-2 text-sm text-gray-700">{category}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Tags */}
                            <div>
                                <h3 className="text-sm font-medium text-gray-900 mb-3">Popular Tags</h3>
                                <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
                                    {popularTags.map(tag => (
                                        <button
                                            key={tag}
                                            onClick={() => handleTagToggle(tag)}
                                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedTags.includes(tag)
                                                ? 'bg-primary-100 text-primary-800 border border-primary-200'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                }`}
                                        >
                                            {tag}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Special Filters */}
                            <div>
                                <h3 className="text-sm font-medium text-gray-900 mb-3">Special Filters</h3>
                                <div className="space-y-2">
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={showTrending}
                                            onChange={(e) => setShowTrending(e.target.checked)}
                                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                        />
                                        <FireIcon className="h-4 w-4 ml-2 mr-1 text-orange-500" />
                                        <span className="text-sm text-gray-700">Trending</span>
                                    </label>
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={showFeatured}
                                            onChange={(e) => setShowFeatured(e.target.checked)}
                                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                        />
                                        <span className="ml-2 text-sm text-gray-700">Featured</span>
                                    </label>
                                </div>
                            </div>

                            {/* Sort Options */}
                            {!showTrending && (
                                <div>
                                    <h3 className="text-sm font-medium text-gray-900 mb-3">Sort By</h3>
                                    <div className="space-y-2">
                                        <select
                                            value={sortBy}
                                            onChange={(e) => setSortBy(e.target.value)}
                                            className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 text-sm"
                                        >
                                            <option value="publishedAt">Publish Date</option>
                                            <option value="createdAt">Created Date</option>
                                            <option value="views">Views</option>
                                            <option value="title">Title</option>
                                        </select>
                                        <div className="flex space-x-4">
                                            <label className="flex items-center">
                                                <input
                                                    type="radio"
                                                    name="sortOrder"
                                                    value="desc"
                                                    checked={sortOrder === 'desc'}
                                                    onChange={(e) => setSortOrder(e.target.value)}
                                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                                                />
                                                <span className="ml-2 text-sm text-gray-700">Newest</span>
                                            </label>
                                            <label className="flex items-center">
                                                <input
                                                    type="radio"
                                                    name="sortOrder"
                                                    value="asc"
                                                    checked={sortOrder === 'asc'}
                                                    onChange={(e) => setSortOrder(e.target.value)}
                                                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                                                />
                                                <span className="ml-2 text-sm text-gray-700">Oldest</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            )}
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
                        <p className="text-gray-600 mb-6">
                            {activeFiltersCount > 0
                                ? 'Try adjusting your filters to find more results.'
                                : 'No blogs have been published yet.'
                            }
                        </p>
                        {activeFiltersCount > 0 && (
                            <button
                                onClick={clearFilters}
                                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Blog Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {blogsData.data.data.map((blog) => (
                                <article
                                    key={blog._id}
                                    className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group"
                                >
                                    {/* Featured Image */}
                                    {blog.featuredImage && (
                                        <div className="aspect-w-16 aspect-h-9 overflow-hidden">
                                            <img
                                                src={blog.featuredImage}
                                                alt={blog.title}
                                                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
                                            />
                                        </div>
                                    )}

                                    <div className="p-6">
                                        {/* Meta Information */}
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center space-x-2">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                                                    {blog.category}
                                                </span>
                                                {blog.isFeatured && (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                        Featured
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center text-xs text-gray-500">
                                                <ClockIcon className="h-3 w-3 mr-1" />
                                                {blog.readTime} min
                                            </div>
                                        </div>

                                        {/* Title */}
                                        <h3 className="text-xl font-semibold text-gray-900 mb-3 line-clamp-2 group-hover:text-primary-600 transition-colors">
                                            <Link to={`/blog/${blog.slug}`}>
                                                {blog.title}
                                            </Link>
                                        </h3>

                                        {/* Excerpt */}
                                        <p className="text-gray-600 mb-4 line-clamp-3 text-sm">
                                            {truncateText(blog.excerpt, 150)}
                                        </p>

                                        {/* Tags */}
                                        {blog.tags && blog.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mb-4">
                                                {blog.tags.slice(0, 3).map(tag => (
                                                    <span
                                                        key={tag}
                                                        className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700"
                                                    >
                                                        #{tag}
                                                    </span>
                                                ))}
                                                {blog.tags.length > 3 && (
                                                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700">
                                                        +{blog.tags.length - 3} more
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        {/* Footer */}
                                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                            {/* Author */}
                                            <div className="flex items-center space-x-2">
                                                {blog.author.avatar ? (
                                                    <img
                                                        src={blog.author.avatar}
                                                        alt={blog.author.name}
                                                        className="w-6 h-6 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
                                                        <span className="text-white text-xs font-medium">
                                                            {blog.author.name.charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                )}
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-medium text-gray-900">
                                                        {blog.author.name}
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        {formatRelativeDate(blog.publishedAt)}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Stats */}
                                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                                                <div className="flex items-center">
                                                    <EyeIcon className="h-3 w-3 mr-1" />
                                                    {blog.views}
                                                </div>
                                                <div className="flex items-center">
                                                    <HeartIcon className="h-3 w-3 mr-1" />
                                                    {blog.likeCount}
                                                </div>
                                                <div className="flex items-center">
                                                    <ChatBubbleLeftIcon className="h-3 w-3 mr-1" />
                                                    {blog.commentCount}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>

                        {/* Pagination */}
                        {blogsData.data.pagination.pages > 1 && (
                            <div className="flex justify-center items-center space-x-2 mt-12">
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
        </div>
    );
};

export default BlogList;
