const express = require('express');
const { body, validationResult } = require('express-validator');
const Blog = require('../models/Blog');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { sendEmail, emailTemplates } = require('../utils/email');

const router = express.Router();

// Apply admin authorization to all routes
router.use(protect);
router.use(authorize('admin'));

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Admin only
router.get('/stats', async (req, res) => {
    try {
        const [
            totalUsers,
            totalBlogs,
            pendingBlogs,
            approvedBlogs,
            rejectedBlogs,
            totalViews,
            totalLikes
        ] = await Promise.all([
            User.countDocuments(),
            Blog.countDocuments(),
            Blog.countDocuments({ status: 'pending' }),
            Blog.countDocuments({ status: 'approved' }),
            Blog.countDocuments({ status: 'rejected' }),
            Blog.aggregate([{ $group: { _id: null, total: { $sum: '$views' } } }]),
            Blog.aggregate([{ $group: { _id: null, total: { $sum: { $size: '$likes' } } } }])
        ]);

        // Get recent activity (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const [recentUsers, recentBlogs] = await Promise.all([
            User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
            Blog.countDocuments({ createdAt: { $gte: sevenDaysAgo } })
        ]);

        // Get top authors by blog count
        const topAuthors = await Blog.aggregate([
            { $match: { status: 'approved' } },
            { $group: { _id: '$author', blogCount: { $sum: 1 }, totalViews: { $sum: '$views' } } },
            { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'author' } },
            { $unwind: '$author' },
            { $sort: { blogCount: -1 } },
            { $limit: 5 },
            {
                $project: {
                    _id: 1,
                    blogCount: 1,
                    totalViews: 1,
                    'author.name': 1,
                    'author.email': 1,
                    'author.avatar': 1
                }
            }
        ]);

        res.json({
            success: true,
            data: {
                overview: {
                    totalUsers,
                    totalBlogs,
                    pendingBlogs,
                    approvedBlogs,
                    rejectedBlogs,
                    totalViews: totalViews[0]?.total || 0,
                    totalLikes: totalLikes[0]?.total || 0
                },
                recentActivity: {
                    newUsers: recentUsers,
                    newBlogs: recentBlogs
                },
                topAuthors
            }
        });
    } catch (error) {
        console.error('Get admin stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching admin stats'
        });
    }
});

// @desc    Get all blogs for admin review
// @route   GET /api/admin/blogs
// @access  Admin only
router.get('/blogs', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            category,
            search,
            sort = 'createdAt',
            order = 'desc'
        } = req.query;

        const query = {};

        if (status) {
            query.status = status;
        }

        if (category) {
            query.category = category;
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { content: { $regex: search, $options: 'i' } }
            ];
        }

        const sortOptions = {};
        sortOptions[sort] = order === 'desc' ? -1 : 1;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const blogs = await Blog.find(query)
            .populate('author', 'name email avatar')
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
        console.error('Get admin blogs error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching blogs for admin'
        });
    }
});

// @desc    Approve blog
// @route   PUT /api/admin/blogs/:id/approve
// @access  Admin only
router.put('/blogs/:id/approve', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id).populate('author', 'name email');

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        if (blog.status === 'approved') {
            return res.status(400).json({
                success: false,
                message: 'Blog is already approved'
            });
        }

        // Update blog status
        blog.status = 'approved';
        blog.publishedAt = new Date();
        blog.approvedBy = req.user.id;
        blog.approvedAt = new Date();
        blog.rejectionReason = null;

        await blog.save();

        // Update author's blog count and total views
        await User.findByIdAndUpdate(blog.author._id, {
            $inc: { blogsCount: 1 }
        });

        // Send approval email
        try {
            const approvalTemplate = emailTemplates.blogApproved(blog.title, blog.slug);
            await sendEmail({
                email: blog.author.email,
                ...approvalTemplate
            });
        } catch (emailError) {
            console.log('Approval email failed to send:', emailError.message);
        }

        res.json({
            success: true,
            data: blog,
            message: 'Blog approved successfully'
        });
    } catch (error) {
        console.error('Approve blog error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while approving blog'
        });
    }
});

// @desc    Reject blog
// @route   PUT /api/admin/blogs/:id/reject
// @access  Admin only
router.put('/blogs/:id/reject', [
    body('rejectionReason')
        .notEmpty()
        .withMessage('Rejection reason is required')
        .isLength({ min: 10, max: 500 })
        .withMessage('Rejection reason must be between 10 and 500 characters')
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

        const blog = await Blog.findById(req.params.id).populate('author', 'name email');

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        if (blog.status === 'rejected') {
            return res.status(400).json({
                success: false,
                message: 'Blog is already rejected'
            });
        }

        // Update blog status
        blog.status = 'rejected';
        blog.rejectionReason = req.body.rejectionReason;
        blog.publishedAt = null;
        blog.approvedBy = null;
        blog.approvedAt = null;

        await blog.save();

        // Send rejection email
        try {
            const rejectionTemplate = emailTemplates.blogRejected(blog.title, req.body.rejectionReason);
            await sendEmail({
                email: blog.author.email,
                ...rejectionTemplate
            });
        } catch (emailError) {
            console.log('Rejection email failed to send:', emailError.message);
        }

        res.json({
            success: true,
            data: blog,
            message: 'Blog rejected successfully'
        });
    } catch (error) {
        console.error('Reject blog error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while rejecting blog'
        });
    }
});

// @desc    Hide/Unhide blog
// @route   PUT /api/admin/blogs/:id/toggle-visibility
// @access  Admin only
router.put('/blogs/:id/toggle-visibility', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        // Toggle between approved and hidden status
        if (blog.status === 'approved') {
            blog.status = 'hidden';
        } else if (blog.status === 'hidden') {
            blog.status = 'approved';
        } else {
            return res.status(400).json({
                success: false,
                message: 'Can only hide/unhide approved or hidden blogs'
            });
        }

        await blog.save();

        res.json({
            success: true,
            data: blog,
            message: `Blog ${blog.status === 'hidden' ? 'hidden' : 'unhidden'} successfully`
        });
    } catch (error) {
        console.error('Toggle blog visibility error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while toggling blog visibility'
        });
    }
});

// @desc    Feature/Unfeature blog
// @route   PUT /api/admin/blogs/:id/toggle-feature
// @access  Admin only
router.put('/blogs/:id/toggle-feature', async (req, res) => {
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
                message: 'Can only feature approved blogs'
            });
        }

        blog.isFeatured = !blog.isFeatured;
        await blog.save();

        res.json({
            success: true,
            data: blog,
            message: `Blog ${blog.isFeatured ? 'featured' : 'unfeatured'} successfully`
        });
    } catch (error) {
        console.error('Toggle blog feature error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while toggling blog feature'
        });
    }
});

// @desc    Delete blog (admin)
// @route   DELETE /api/admin/blogs/:id
// @access  Admin only
router.delete('/blogs/:id', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id).populate('author');

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        // Update author's blog count if it was approved
        if (blog.status === 'approved') {
            await User.findByIdAndUpdate(blog.author._id, {
                $inc: { blogsCount: -1 }
            });
        }

        await Blog.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Blog deleted successfully'
        });
    } catch (error) {
        console.error('Admin delete blog error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting blog'
        });
    }
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin only
router.get('/users', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search,
            role,
            sort = 'createdAt',
            order = 'desc'
        } = req.query;

        const query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        if (role) {
            query.role = role;
        }

        const sortOptions = {};
        sortOptions[sort] = order === 'desc' ? -1 : 1;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const users = await User.find(query)
            .sort(sortOptions)
            .skip(skip)
            .limit(parseInt(limit))
            .lean();

        const total = await User.countDocuments(query);

        res.json({
            success: true,
            data: users,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / parseInt(limit)),
                total,
                hasNext: page < Math.ceil(total / parseInt(limit)),
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Get admin users error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching users'
        });
    }
});

// @desc    Toggle user active status
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Admin only
router.put('/users/:id/toggle-status', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Don't allow deactivating other admins
        if (user.role === 'admin' && user._id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Cannot deactivate other admin accounts'
            });
        }

        user.isActive = !user.isActive;
        await user.save();

        res.json({
            success: true,
            data: user,
            message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`
        });
    } catch (error) {
        console.error('Toggle user status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while toggling user status'
        });
    }
});

// @desc    Change user role
// @route   PUT /api/admin/users/:id/role
// @access  Admin only
router.put('/users/:id/role', [
    body('role')
        .isIn(['user', 'admin'])
        .withMessage('Role must be either user or admin')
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

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Don't allow changing own role
        if (user._id.toString() === req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Cannot change your own role'
            });
        }

        user.role = req.body.role;
        await user.save();

        res.json({
            success: true,
            data: user,
            message: `User role changed to ${req.body.role} successfully`
        });
    } catch (error) {
        console.error('Change user role error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while changing user role'
        });
    }
});

// @desc    Get comment management
// @route   GET /api/admin/comments
// @access  Admin only
router.get('/comments', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            status = 'all',
            search
        } = req.query;

        const pipeline = [
            { $unwind: '$comments' },
            {
                $lookup: {
                    from: 'users',
                    localField: 'comments.user',
                    foreignField: '_id',
                    as: 'comments.user'
                }
            },
            { $unwind: '$comments.user' },
            {
                $project: {
                    _id: '$comments._id',
                    blogId: '$_id',
                    blogTitle: '$title',
                    content: '$comments.content',
                    user: '$comments.user',
                    isApproved: '$comments.isApproved',
                    createdAt: '$comments.createdAt'
                }
            }
        ];

        // Add status filter
        if (status !== 'all') {
            const isApproved = status === 'approved';
            pipeline.push({ $match: { isApproved } });
        }

        // Add search filter
        if (search) {
            pipeline.push({
                $match: {
                    $or: [
                        { content: { $regex: search, $options: 'i' } },
                        { blogTitle: { $regex: search, $options: 'i' } },
                        { 'user.name': { $regex: search, $options: 'i' } }
                    ]
                }
            });
        }

        // Add pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        pipeline.push(
            { $sort: { createdAt: -1 } },
            { $skip: skip },
            { $limit: parseInt(limit) }
        );

        const comments = await Blog.aggregate(pipeline);

        // Get total count
        const countPipeline = [...pipeline.slice(0, -3)]; // Remove sort, skip, limit
        countPipeline.push({ $count: 'total' });
        const totalResult = await Blog.aggregate(countPipeline);
        const total = totalResult[0]?.total || 0;

        res.json({
            success: true,
            data: comments,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / parseInt(limit)),
                total,
                hasNext: page < Math.ceil(total / parseInt(limit)),
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Get admin comments error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching comments'
        });
    }
});

// @desc    Toggle comment approval
// @route   PUT /api/admin/comments/:blogId/:commentId/toggle-approval
// @access  Admin only
router.put('/comments/:blogId/:commentId/toggle-approval', async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.blogId);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        const comment = blog.comments.id(req.params.commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'Comment not found'
            });
        }

        comment.isApproved = !comment.isApproved;
        await blog.save();

        res.json({
            success: true,
            message: `Comment ${comment.isApproved ? 'approved' : 'hidden'} successfully`
        });
    } catch (error) {
        console.error('Toggle comment approval error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while toggling comment approval'
        });
    }
});

module.exports = router;
