const express = require('express');
const Blog = require('../models/Blog');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get blog analytics (for author or admin)
// @route   GET /api/analytics/blog/:id
// @access  Private
router.get('/blog/:id', protect, async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id)
            .populate('author', 'name email')
            .populate('likes.user', 'name')
            .populate('comments.user', 'name');

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        // Check if user can view analytics (author or admin)
        if (blog.author._id.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view analytics for this blog'
            });
        }

        // Get analytics data
        const analytics = {
            overview: {
                views: blog.views,
                likes: blog.likes.length,
                comments: blog.comments.filter(comment => comment.isApproved).length,
                shares: 0, // Placeholder for future implementation
                readTime: blog.readTime
            },
            engagement: {
                likeRate: blog.views > 0 ? ((blog.likes.length / blog.views) * 100).toFixed(2) : 0,
                commentRate: blog.views > 0 ? ((blog.comments.length / blog.views) * 100).toFixed(2) : 0
            },
            timeline: {
                createdAt: blog.createdAt,
                publishedAt: blog.publishedAt,
                lastUpdated: blog.updatedAt
            },
            recentActivity: {
                recentLikes: blog.likes
                    .sort((a, b) => new Date(b.likedAt) - new Date(a.likedAt))
                    .slice(0, 10),
                recentComments: blog.comments
                    .filter(comment => comment.isApproved)
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .slice(0, 5)
            }
        };

        res.json({
            success: true,
            data: analytics
        });
    } catch (error) {
        console.error('Get blog analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching blog analytics'
        });
    }
});

// @desc    Get user analytics dashboard
// @route   GET /api/analytics/dashboard
// @access  Private
router.get('/dashboard', protect, async (req, res) => {
    try {
        const userId = req.user.id;

        // Get user's blog statistics
        const [
            totalBlogs,
            publishedBlogs,
            pendingBlogs,
            totalViews,
            totalLikes,
            totalComments
        ] = await Promise.all([
            Blog.countDocuments({ author: userId }),
            Blog.countDocuments({ author: userId, status: 'approved' }),
            Blog.countDocuments({ author: userId, status: 'pending' }),
            Blog.aggregate([
                { $match: { author: userId, status: 'approved' } },
                { $group: { _id: null, total: { $sum: '$views' } } }
            ]),
            Blog.aggregate([
                { $match: { author: userId, status: 'approved' } },
                { $group: { _id: null, total: { $sum: { $size: '$likes' } } } }
            ]),
            Blog.aggregate([
                { $match: { author: userId, status: 'approved' } },
                { $group: { _id: null, total: { $sum: { $size: '$comments' } } } }
            ])
        ]);

        // Get top performing blogs
        const topBlogs = await Blog.find({
            author: userId,
            status: 'approved'
        })
            .select('title slug views likes comments publishedAt')
            .sort({ views: -1 })
            .limit(5)
            .lean();

        // Add computed fields to top blogs
        const topBlogsWithComputed = topBlogs.map(blog => ({
            ...blog,
            likeCount: blog.likes.length,
            commentCount: blog.comments.filter(comment => comment.isApproved).length,
            engagementScore: (blog.likes.length * 3) + (blog.comments.length * 5) + (blog.views * 1)
        }));

        // Get recent activity (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentStats = await Blog.aggregate([
            {
                $match: {
                    author: userId,
                    status: 'approved',
                    publishedAt: { $gte: thirtyDaysAgo }
                }
            },
            {
                $group: {
                    _id: null,
                    recentViews: { $sum: '$views' },
                    recentLikes: { $sum: { $size: '$likes' } },
                    recentComments: { $sum: { $size: '$comments' } },
                    recentBlogs: { $sum: 1 }
                }
            }
        ]);

        const recentActivity = recentStats[0] || {
            recentViews: 0,
            recentLikes: 0,
            recentComments: 0,
            recentBlogs: 0
        };

        res.json({
            success: true,
            data: {
                overview: {
                    totalBlogs,
                    publishedBlogs,
                    pendingBlogs,
                    totalViews: totalViews[0]?.total || 0,
                    totalLikes: totalLikes[0]?.total || 0,
                    totalComments: totalComments[0]?.total || 0
                },
                recentActivity,
                topBlogs: topBlogsWithComputed
            }
        });
    } catch (error) {
        console.error('Get user analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching user analytics'
        });
    }
});

// @desc    Get platform analytics (admin only)
// @route   GET /api/analytics/platform
// @access  Admin only
router.get('/platform', protect, authorize('admin'), async (req, res) => {
    try {
        const { period = '30' } = req.query; // days
        const daysAgo = new Date();
        daysAgo.setDate(daysAgo.getDate() - parseInt(period));

        // Get platform-wide statistics
        const [
            totalUsers,
            activeUsers,
            totalBlogs,
            publishedBlogs,
            totalViews,
            totalLikes,
            totalComments
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ isActive: true }),
            Blog.countDocuments(),
            Blog.countDocuments({ status: 'approved' }),
            Blog.aggregate([
                { $match: { status: 'approved' } },
                { $group: { _id: null, total: { $sum: '$views' } } }
            ]),
            Blog.aggregate([
                { $match: { status: 'approved' } },
                { $group: { _id: null, total: { $sum: { $size: '$likes' } } } }
            ]),
            Blog.aggregate([
                { $match: { status: 'approved' } },
                { $group: { _id: null, total: { $sum: { $size: '$comments' } } } }
            ])
        ]);

        // Get trending categories
        const trendingCategories = await Blog.aggregate([
            { $match: { status: 'approved', publishedAt: { $gte: daysAgo } } },
            {
                $group: {
                    _id: '$category',
                    blogCount: { $sum: 1 },
                    totalViews: { $sum: '$views' },
                    totalLikes: { $sum: { $size: '$likes' } }
                }
            },
            { $sort: { blogCount: -1 } },
            { $limit: 10 }
        ]);

        // Get top authors
        const topAuthors = await Blog.aggregate([
            { $match: { status: 'approved', publishedAt: { $gte: daysAgo } } },
            {
                $group: {
                    _id: '$author',
                    blogCount: { $sum: 1 },
                    totalViews: { $sum: '$views' },
                    totalLikes: { $sum: { $size: '$likes' } }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'author'
                }
            },
            { $unwind: '$author' },
            { $sort: { totalViews: -1 } },
            { $limit: 10 },
            {
                $project: {
                    _id: 1,
                    blogCount: 1,
                    totalViews: 1,
                    totalLikes: 1,
                    'author.name': 1,
                    'author.email': 1,
                    'author.avatar': 1
                }
            }
        ]);

        // Get growth metrics
        const growthMetrics = await Promise.all([
            User.countDocuments({ createdAt: { $gte: daysAgo } }),
            Blog.countDocuments({ createdAt: { $gte: daysAgo } }),
            Blog.countDocuments({ status: 'approved', publishedAt: { $gte: daysAgo } })
        ]);

        res.json({
            success: true,
            data: {
                overview: {
                    totalUsers,
                    activeUsers,
                    totalBlogs,
                    publishedBlogs,
                    totalViews: totalViews[0]?.total || 0,
                    totalLikes: totalLikes[0]?.total || 0,
                    totalComments: totalComments[0]?.total || 0
                },
                growth: {
                    newUsers: growthMetrics[0],
                    newBlogs: growthMetrics[1],
                    newPublished: growthMetrics[2]
                },
                trending: {
                    categories: trendingCategories,
                    authors: topAuthors
                }
            }
        });
    } catch (error) {
        console.error('Get platform analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching platform analytics'
        });
    }
});

module.exports = router;
