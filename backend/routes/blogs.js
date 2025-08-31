const express = require('express');
const { body, validationResult } = require('express-validator');
const Blog = require('../models/Blog');
const User = require('../models/User');
const { protect, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// @desc    Get all blogs (published only for public, all statuses for author)
// @route   GET /api/blogs
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            category,
            tags,
            search,
            sort = 'publishedAt',
            order = 'desc',
            trending,
            featured
        } = req.query;

        const query = {};
        const sortOptions = {};

        // Build query filters
        if (!req.user || req.user.role !== 'admin') {
            query.status = 'approved';
        }

        if (category) {
            query.category = category;
        }

        if (tags) {
            const tagArray = tags.split(',').map(tag => tag.trim());
            query.tags = { $in: tagArray };
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { content: { $regex: search, $options: 'i' } },
                { excerpt: { $regex: search, $options: 'i' } }
            ];
        }

        if (featured === 'true') {
            query.isFeatured = true;
        }

        // Build sort options
        if (trending === 'true') {
            // For trending, we'll sort after calculating trending score
            sortOptions['publishedAt'] = -1; // Default fallback
        } else {
            sortOptions[sort] = order === 'desc' ? -1 : 1;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        let blogs;

        if (trending === 'true') {
            // For trending blogs, we need to aggregate and sort by calculated trending score
            blogs = await Blog.aggregate([
                { $match: query },
                {
                    $addFields: {
                        trendingScore: {
                            $add: [
                                { $multiply: [{ $size: '$likes' }, 3] },
                                { $multiply: [{ $size: '$comments' }, 5] },
                                { $multiply: ['$views', 1] }
                            ]
                        }
                    }
                },
                { $sort: { trendingScore: -1, publishedAt: -1 } },
                { $skip: skip },
                { $limit: parseInt(limit) },
                {
                    $lookup: {
                        from: 'users',
                        localField: 'author',
                        foreignField: '_id',
                        as: 'author',
                        pipeline: [
                            { $project: { name: 1, avatar: 1, bio: 1, socialLinks: 1 } }
                        ]
                    }
                },
                { $unwind: '$author' },
                {
                    $lookup: {
                        from: 'users',
                        localField: 'approvedBy',
                        foreignField: '_id',
                        as: 'approvedBy',
                        pipeline: [
                            { $project: { name: 1 } }
                        ]
                    }
                },
                {
                    $addFields: {
                        approvedBy: { $arrayElemAt: ['$approvedBy', 0] }
                    }
                }
            ]);
        } else {
            blogs = await Blog.find(query)
                .populate('author', 'name avatar bio socialLinks')
                .populate('approvedBy', 'name')
                .sort(sortOptions)
                .skip(skip)
                .limit(parseInt(limit))
                .lean();
        }

        const total = await Blog.countDocuments(query);

        // Add computed fields
        const blogsWithComputed = blogs.map(blog => ({
            ...blog,
            likeCount: blog.likes.length,
            commentCount: blog.comments.filter(comment => comment.isApproved).length,
            trendingScore: (blog.likes.length * 3) + (blog.comments.length * 5) + (blog.views * 1),
            isLikedByUser: req.user ? blog.likes.some(like => like.user.toString() === req.user.id) : false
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
        console.error('Get blogs error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching blogs'
        });
    }
});

// @desc    Get single blog by slug
// @route   GET /api/blogs/:slug
// @access  Public
router.get('/:slug', optionalAuth, async (req, res) => {
    try {
        const blog = await Blog.findOne({ slug: req.params.slug })
            .populate('author', 'name avatar bio socialLinks blogsCount totalViews totalLikes')
            .populate('comments.user', 'name avatar')
            .populate('approvedBy', 'name');

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        // Check if user can view this blog
        if (blog.status !== 'approved' && (!req.user || req.user.id !== blog.author._id.toString() && req.user.role !== 'admin')) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        // Increment views (only for approved blogs and not by author)
        if (blog.status === 'approved' && (!req.user || req.user.id !== blog.author._id.toString())) {
            blog.views += 1;
            await blog.save();
        }

        // Filter approved comments only (unless user is admin or author)
        if (!req.user || (req.user.role !== 'admin' && req.user.id !== blog.author._id.toString())) {
            blog.comments = blog.comments.filter(comment => comment.isApproved);
        }

        const blogData = {
            ...blog.toObject(),
            likeCount: blog.likes.length,
            commentCount: blog.comments.length,
            isLikedByUser: req.user ? blog.likes.some(like => like.user.toString() === req.user.id) : false
        };

        res.json({
            success: true,
            data: blogData
        });
    } catch (error) {
        console.error('Get blog error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching blog'
        });
    }
});

// @desc    Create new blog
// @route   POST /api/blogs
// @access  Private
router.post('/', protect, upload.single('featuredImage'), [
    body('title')
        .trim()
        .isLength({ min: 5, max: 200 })
        .withMessage('Title must be between 5 and 200 characters'),
    body('content')
        .isLength({ min: 50 })
        .withMessage('Content must be at least 50 characters'),
    body('category')
        .notEmpty()
        .withMessage('Category is required'),
    body('excerpt')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Excerpt cannot exceed 500 characters'),
    body('metaDescription')
        .optional()
        .isLength({ max: 160 })
        .withMessage('Meta description cannot exceed 160 characters')
], async (req, res) => {
    try {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const blogData = {
            ...req.body,
            author: req.user.id
        };

        // Handle tags
        if (req.body.tags) {
            blogData.tags = typeof req.body.tags === 'string'
                ? req.body.tags.split(',').map(tag => tag.trim().toLowerCase())
                : req.body.tags;
        }

        // Handle meta keywords
        if (req.body.metaKeywords) {
            blogData.metaKeywords = typeof req.body.metaKeywords === 'string'
                ? req.body.metaKeywords.split(',').map(keyword => keyword.trim())
                : req.body.metaKeywords;
        }

        // Handle featured image upload
        if (req.file) {
            blogData.featuredImage = `/uploads/blog-images/${req.file.filename}`;
        }

        const blog = await Blog.create(blogData);

        // Populate author information
        await blog.populate('author', 'name avatar bio socialLinks');

        res.status(201).json({
            success: true,
            data: blog,
            message: 'Blog submitted for approval'
        });
    } catch (error) {
        console.error('Create blog error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating blog'
        });
    }
});

// @desc    Update blog
// @route   PUT /api/blogs/:id
// @access  Private
router.put('/:id', protect, upload.single('featuredImage'), [
    body('title')
        .optional()
        .trim()
        .isLength({ min: 5, max: 200 })
        .withMessage('Title must be between 5 and 200 characters'),
    body('content')
        .optional()
        .isLength({ min: 50 })
        .withMessage('Content must be at least 50 characters'),
    body('excerpt')
        .optional()
        .isLength({ max: 500 })
        .withMessage('Excerpt cannot exceed 500 characters'),
    body('metaDescription')
        .optional()
        .isLength({ max: 160 })
        .withMessage('Meta description cannot exceed 160 characters')
], async (req, res) => {
    try {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        // Check ownership (author or admin)
        if (blog.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this blog'
            });
        }

        const updateData = { ...req.body };

        // Handle tags
        if (req.body.tags) {
            updateData.tags = typeof req.body.tags === 'string'
                ? req.body.tags.split(',').map(tag => tag.trim().toLowerCase())
                : req.body.tags;
        }

        // Handle meta keywords
        if (req.body.metaKeywords) {
            updateData.metaKeywords = typeof req.body.metaKeywords === 'string'
                ? req.body.metaKeywords.split(',').map(keyword => keyword.trim())
                : req.body.metaKeywords;
        }

        // Handle featured image upload
        if (req.file) {
            updateData.featuredImage = `/uploads/blog-images/${req.file.filename}`;
        }

        // If content is updated and blog was approved, set status back to pending
        if ((req.body.title || req.body.content) && blog.status === 'approved' && req.user.role !== 'admin') {
            updateData.status = 'pending';
            updateData.publishedAt = null;
            updateData.approvedBy = null;
            updateData.approvedAt = null;
        }

        const updatedBlog = await Blog.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate('author', 'name avatar bio socialLinks');

        res.json({
            success: true,
            data: updatedBlog,
            message: blog.status === 'approved' && (req.body.title || req.body.content) && req.user.role !== 'admin'
                ? 'Blog updated and resubmitted for approval'
                : 'Blog updated successfully'
        });
    } catch (error) {
        console.error('Update blog error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating blog'
        });
    }
});

// @desc    Delete blog
// @route   DELETE /api/blogs/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        // Check ownership (author or admin)
        if (blog.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this blog'
            });
        }

        await Blog.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Blog deleted successfully'
        });
    } catch (error) {
        console.error('Delete blog error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting blog'
        });
    }
});

// @desc    Like/Unlike blog
// @route   POST /api/blogs/:id/like
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        if (blog.status !== 'approved') {
            return res.status(400).json({
                success: false,
                message: 'Cannot like unpublished blog'
            });
        }

        const existingLikeIndex = blog.likes.findIndex(
            like => like.user.toString() === req.user.id
        );

        if (existingLikeIndex > -1) {
            // Unlike
            blog.likes.splice(existingLikeIndex, 1);
        } else {
            // Like
            blog.likes.push({ user: req.user.id });
        }

        await blog.save();

        res.json({
            success: true,
            data: {
                isLiked: existingLikeIndex === -1,
                likeCount: blog.likes.length
            },
            message: existingLikeIndex > -1 ? 'Blog unliked' : 'Blog liked'
        });
    } catch (error) {
        console.error('Like blog error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while processing like'
        });
    }
});

// @desc    Add comment to blog
// @route   POST /api/blogs/:id/comments
// @access  Private
router.post('/:id/comments', protect, [
    body('content')
        .trim()
        .isLength({ min: 1, max: 1000 })
        .withMessage('Comment must be between 1 and 1000 characters')
], async (req, res) => {
    try {
        // Check validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        if (blog.status !== 'approved') {
            return res.status(400).json({
                success: false,
                message: 'Cannot comment on unpublished blog'
            });
        }

        const newComment = {
            user: req.user.id,
            content: req.body.content,
            isApproved: true // Auto-approve comments for now
        };

        blog.comments.push(newComment);
        await blog.save();

        // Populate the new comment
        await blog.populate('comments.user', 'name avatar');

        const addedComment = blog.comments[blog.comments.length - 1];

        res.status(201).json({
            success: true,
            data: addedComment,
            message: 'Comment added successfully'
        });
    } catch (error) {
        console.error('Add comment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while adding comment'
        });
    }
});

// @desc    Get user's blogs
// @route   GET /api/blogs/user/me
// @access  Private
router.get('/user/me', protect, async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            sort = 'createdAt',
            order = 'desc'
        } = req.query;

        const query = { author: req.user.id };

        if (status) {
            query.status = status;
        }

        const sortOptions = {};
        sortOptions[sort] = order === 'desc' ? -1 : 1;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const blogs = await Blog.find(query)
            .populate('author', 'name avatar bio')
            .populate('approvedBy', 'name')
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
