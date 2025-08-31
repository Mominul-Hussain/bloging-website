import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
    ArrowRightIcon,
    FireIcon,
    ChartBarIcon,
    SparklesIcon,
    CodeBracketIcon,
    BookOpenIcon
} from '@heroicons/react/24/outline';
import { blogAPI } from '../services/api';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { formatRelativeDate, truncateText } from '../utils/utils';

const Home = () => {
    // Fetch latest blogs
    const { data: latestBlogs, isLoading: latestLoading } = useQuery(
        'latest-blogs',
        () => blogAPI.getBlogs({ limit: 6, sort: 'publishedAt', order: 'desc' }),
        { staleTime: 5 * 60 * 1000 } // 5 minutes
    );

    // Fetch trending blogs
    const { data: trendingBlogs, isLoading: trendingLoading } = useQuery(
        'trending-blogs',
        () => blogAPI.getBlogs({ limit: 4, trending: 'true' }),
        { staleTime: 5 * 60 * 1000 }
    );

    // Fetch featured blogs
    const { data: featuredBlogs, isLoading: featuredLoading } = useQuery(
        'featured-blogs',
        () => blogAPI.getBlogs({ limit: 3, featured: 'true' }),
        { staleTime: 5 * 60 * 1000 }
    );

    const categories = [
        { name: 'Technology', icon: SparklesIcon, count: '120+' },
        { name: 'Programming', icon: CodeBracketIcon, count: '95+' },
        { name: 'Web Development', icon: BookOpenIcon, count: '80+' },
        { name: 'AI/ML', icon: ChartBarIcon, count: '45+' },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-purple-700 text-white">
                <div className="absolute inset-0 bg-black opacity-10"></div>
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
                    <div className="text-center">
                        <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                            Share Your <span className="text-yellow-300">Tech Insights</span>
                            <br />
                            with the World
                        </h1>
                        <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto leading-relaxed">
                            Join thousands of developers sharing knowledge, tutorials, and insights on the latest technologies
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <Link
                                to="/register"
                                className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-primary-700 bg-white hover:bg-gray-50 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                            >
                                Start Writing Today
                                <ArrowRightIcon className="ml-2 h-5 w-5" />
                            </Link>
                            <Link
                                to="/blogs"
                                className="inline-flex items-center px-8 py-3 border-2 border-white text-base font-medium rounded-md text-white hover:bg-white hover:text-primary-700 transition-all duration-200"
                            >
                                Explore Blogs
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                        <div>
                            <div className="text-3xl font-bold text-primary-600">1000+</div>
                            <div className="text-gray-600">Published Blogs</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold text-primary-600">500+</div>
                            <div className="text-gray-600">Active Writers</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold text-primary-600">50K+</div>
                            <div className="text-gray-600">Monthly Readers</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold text-primary-600">15+</div>
                            <div className="text-gray-600">Categories</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Blogs Section */}
            {featuredBlogs?.data?.data?.length > 0 && (
                <section className="py-16 bg-gray-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Articles</h2>
                            <p className="text-lg text-gray-600">Hand-picked content from our community</p>
                        </div>

                        {featuredLoading ? (
                            <div className="flex justify-center">
                                <LoadingSpinner size="large" />
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                {featuredBlogs.data.data.map((blog) => (
                                    <article key={blog._id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden">
                                        {blog.featuredImage && (
                                            <img
                                                src={blog.featuredImage}
                                                alt={blog.title}
                                                className="w-full h-48 object-cover"
                                            />
                                        )}
                                        <div className="p-6">
                                            <div className="flex items-center mb-3">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                                                    <SparklesIcon className="w-3 h-3 mr-1" />
                                                    Featured
                                                </span>
                                                <span className="mx-2 text-gray-300">•</span>
                                                <span className="text-sm text-gray-500">{blog.category}</span>
                                            </div>
                                            <h3 className="text-xl font-semibold text-gray-900 mb-3 line-clamp-2">
                                                <Link to={`/blog/${blog.slug}`} className="hover:text-primary-600 transition-colors">
                                                    {blog.title}
                                                </Link>
                                            </h3>
                                            <p className="text-gray-600 mb-4 line-clamp-3">
                                                {truncateText(blog.excerpt, 120)}
                                            </p>
                                            <div className="flex items-center justify-between">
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
                                                    <span className="text-sm text-gray-700">{blog.author.name}</span>
                                                </div>
                                                <span className="text-sm text-gray-500">
                                                    {formatRelativeDate(blog.publishedAt)}
                                                </span>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* Latest Blogs Section */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center mb-12">
                        <div>
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">Latest Articles</h2>
                            <p className="text-lg text-gray-600">Fresh content from our writers</p>
                        </div>
                        <Link
                            to="/blogs"
                            className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium"
                        >
                            View all blogs
                            <ArrowRightIcon className="ml-1 h-4 w-4" />
                        </Link>
                    </div>

                    {latestLoading ? (
                        <div className="flex justify-center">
                            <LoadingSpinner size="large" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {latestBlogs?.data?.data?.map((blog) => (
                                <article key={blog._id} className="bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow duration-200 overflow-hidden">
                                    {blog.featuredImage && (
                                        <img
                                            src={blog.featuredImage}
                                            alt={blog.title}
                                            className="w-full h-48 object-cover"
                                        />
                                    )}
                                    <div className="p-6">
                                        <div className="flex items-center mb-3">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                {blog.category}
                                            </span>
                                            <span className="mx-2 text-gray-300">•</span>
                                            <span className="text-sm text-gray-500">{blog.readTime} min read</span>
                                        </div>
                                        <h3 className="text-lg font-semibold text-gray-900 mb-3 line-clamp-2">
                                            <Link to={`/blog/${blog.slug}`} className="hover:text-primary-600 transition-colors">
                                                {blog.title}
                                            </Link>
                                        </h3>
                                        <p className="text-gray-600 mb-4 line-clamp-3 text-sm">
                                            {truncateText(blog.excerpt, 100)}
                                        </p>
                                        <div className="flex items-center justify-between text-sm">
                                            <div className="flex items-center space-x-2">
                                                {blog.author.avatar ? (
                                                    <img
                                                        src={blog.author.avatar}
                                                        alt={blog.author.name}
                                                        className="w-5 h-5 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center">
                                                        <span className="text-white text-xs font-medium">
                                                            {blog.author.name.charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                )}
                                                <span className="text-gray-700">{blog.author.name}</span>
                                            </div>
                                            <span className="text-gray-500">
                                                {formatRelativeDate(blog.publishedAt)}
                                            </span>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Trending Blogs Sidebar */}
            {trendingBlogs?.data?.data?.length > 0 && (
                <section className="py-16 bg-gray-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center mb-12">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 mb-4 flex items-center">
                                    <FireIcon className="h-8 w-8 text-orange-500 mr-2" />
                                    Trending This Week
                                </h2>
                                <p className="text-lg text-gray-600">Most popular articles based on engagement</p>
                            </div>
                            <Link
                                to="/blogs?trending=true"
                                className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium"
                            >
                                View all trending
                                <ArrowRightIcon className="ml-1 h-4 w-4" />
                            </Link>
                        </div>

                        {trendingLoading ? (
                            <div className="flex justify-center">
                                <LoadingSpinner size="large" />
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {trendingBlogs.data.data.map((blog, index) => (
                                    <article key={blog._id} className="flex space-x-4 bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                                                <span className="text-orange-600 font-bold text-sm">#{index + 1}</span>
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center mb-2">
                                                <span className="text-xs font-medium text-gray-500 bg-gray-100 rounded-full px-2 py-1">
                                                    {blog.category}
                                                </span>
                                            </div>
                                            <h3 className="text-lg font-medium text-gray-900 mb-2 line-clamp-2">
                                                <Link to={`/blog/${blog.slug}`} className="hover:text-primary-600 transition-colors">
                                                    {blog.title}
                                                </Link>
                                            </h3>
                                            <div className="flex items-center justify-between text-sm text-gray-500">
                                                <span>{blog.author.name}</span>
                                                <div className="flex items-center space-x-3">
                                                    <span>{blog.views} views</span>
                                                    <span>{blog.likeCount} likes</span>
                                                    <span className="text-orange-600 font-medium">
                                                        {blog.trendingScore ? `${Math.round(blog.trendingScore)} pts` : ''}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* Categories Section */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Explore Categories</h2>
                        <p className="text-lg text-gray-600">Discover content in your favorite tech domains</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {categories.map((category) => (
                            <Link
                                key={category.name}
                                to={`/blogs?category=${encodeURIComponent(category.name)}`}
                                className="group p-6 bg-gray-50 rounded-lg hover:bg-primary-50 hover:shadow-md transition-all duration-200 text-center"
                            >
                                <category.icon className="h-8 w-8 text-gray-400 group-hover:text-primary-600 mx-auto mb-3 transition-colors" />
                                <h3 className="text-lg font-medium text-gray-900 mb-1">{category.name}</h3>
                                <p className="text-sm text-gray-500">{category.count} articles</p>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 bg-primary-600">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl font-bold text-white mb-4">Ready to Share Your Knowledge?</h2>
                    <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                        Join our community of developers and start writing about the technologies you love
                    </p>
                    <Link
                        to="/register"
                        className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-primary-700 bg-white hover:bg-gray-50 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                        Get Started Now
                        <ArrowRightIcon className="ml-2 h-5 w-5" />
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default Home;
