const express = require('express');
const User = require('../models/User');
const Blog = require('../models/Blog');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Get user profile by ID
// @route   GET /api/users/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (!user.isActive) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Get user's published blogs
        const blogs = await Blog.find({
            author: user._id,
            status: 'approved'
        })
            .select('title slug excerpt featuredImage category tags publishedAt views likes comments')
            .sort({ publishedAt: -1 })
            .limit(5)
            .lean();

        // Add computed fields to blogs
        const blogsWithComputed = blogs.map(blog => ({
            ...blog,
            likeCount: blog.likes.length,
            commentCount: blog.comments.filter(comment => comment.isApproved).length
        }));

        res.json({
            success: true,
            data: {
                user,
                recentBlogs: blogsWithComputed
            }
        });
    } catch (error) {
        console.error('Get user profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching user profile'
        });
    }
});

// @desc    Get user's published blogs
// @route   GET /api/users/:id/blogs
// @access  Public
router.get('/:id/blogs', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            sort = 'publishedAt',
            order = 'desc'
        } = req.query;

        const user = await User.findById(req.params.id);

        if (!user || !user.isActive) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const query = {
            author: req.params.id,
            status: 'approved'
        };

        const sortOptions = {};
        sortOptions[sort] = order === 'desc' ? -1 : 1;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const blogs = await Blog.find(query)
            .populate('author', 'name avatar bio')
            .sort(sortOptions)
            .skip(skip)
            .limit(parseInt(limit))
            .lean();

        const total = await Blog.countDocuments(query);

        // Add computed fields
        const blogsWithComputed = blogs.map(blog => ({
            ...blog,
            likeCount: blog.likes.length,
            commentCount: blog.comments.filter(comment => comment.isApproved).length
        }));

        res.json({
            success: true,
            data: blogsWithComputed,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / parseInt(limit)),
                total,
                hasNext: page < Math.ceil(total / parseInt(limit)),
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Get user blogs error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching user blogs'
        });
    }
});

module.exports = router;
