const mongoose = require('mongoose');
const slugify = require('slugify');

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide a title'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    content: {
        type: String,
        required: [true, 'Please provide content'],
        minlength: [50, 'Content must be at least 50 characters']
    },
    excerpt: {
        type: String,
        maxlength: [500, 'Excerpt cannot exceed 500 characters']
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    featuredImage: {
        type: String,
        default: null
    },
    category: {
        type: String,
        required: [true, 'Please select a category'],
        enum: [
            'Technology',
            'Programming',
            'Web Development',
            'Mobile Development',
            'Data Science',
            'AI/ML',
            'DevOps',
            'Design',
            'Business',
            'Career',
            'Tutorial',
            'News',
            'Other'
        ]
    },
    tags: [{
        type: String,
        trim: true,
        lowercase: true
    }],
    status: {
        type: String,
        enum: ['draft', 'pending', 'approved', 'rejected', 'hidden'],
        default: 'pending'
    },
    rejectionReason: {
        type: String,
        default: null
    },
    views: {
        type: Number,
        default: 0
    },
    likes: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        likedAt: {
            type: Date,
            default: Date.now
        }
    }],
    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        content: {
            type: String,
            required: true,
            maxlength: [1000, 'Comment cannot exceed 1000 characters']
        },
        isApproved: {
            type: Boolean,
            default: true
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    readTime: {
        type: Number, // in minutes
        default: 1
    },
    isMarkdown: {
        type: Boolean,
        default: false
    },
    publishedAt: {
        type: Date,
        default: null
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    approvedAt: {
        type: Date,
        default: null
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    metaDescription: {
        type: String,
        maxlength: [160, 'Meta description cannot exceed 160 characters']
    },
    metaKeywords: [{
        type: String,
        trim: true
    }]
}, {
    timestamps: true
});

// Indexes for better query performance
blogSchema.index({ slug: 1 });
blogSchema.index({ author: 1 });
blogSchema.index({ status: 1 });
blogSchema.index({ category: 1 });
blogSchema.index({ tags: 1 });
blogSchema.index({ createdAt: -1 });
blogSchema.index({ publishedAt: -1 });
blogSchema.index({ views: -1 });
blogSchema.index({ 'likes': -1 });
blogSchema.index({ isFeatured: 1 });

// Compound indexes for complex queries
blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ category: 1, status: 1 });
blogSchema.index({ author: 1, status: 1 });

// Generate slug before saving
blogSchema.pre('save', function (next) {
    if (this.isModified('title')) {
        this.slug = slugify(this.title, {
            lower: true,
            strict: true,
            remove: /[*+~.()'"!:@]/g
        });

        // Add timestamp to ensure uniqueness
        this.slug += '-' + Date.now();
    }
    next();
});

// Calculate read time before saving
blogSchema.pre('save', function (next) {
    if (this.isModified('content')) {
        const wordsPerMinute = 200;
        const wordCount = this.content.split(/\s+/).length;
        this.readTime = Math.ceil(wordCount / wordsPerMinute);
    }
    next();
});

// Generate excerpt if not provided
blogSchema.pre('save', function (next) {
    if (this.isModified('content') && !this.excerpt) {
        // Remove HTML tags and get first 300 characters
        const plainText = this.content.replace(/<[^>]*>/g, '');
        this.excerpt = plainText.substring(0, 300) + (plainText.length > 300 ? '...' : '');
    }
    next();
});

// Virtual for like count
blogSchema.virtual('likeCount').get(function () {
    return this.likes.length;
});

// Virtual for comment count
blogSchema.virtual('commentCount').get(function () {
    return this.comments.filter(comment => comment.isApproved).length;
});

// Virtual for trending score (combination of likes, comments, and views)
blogSchema.virtual('trendingScore').get(function () {
    const likeWeight = 3;
    const commentWeight = 5;
    const viewWeight = 1;

    return (this.likes.length * likeWeight) +
        (this.comments.length * commentWeight) +
        (this.views * viewWeight);
});

// Ensure virtual fields are serialized
blogSchema.set('toJSON', { virtuals: true });
blogSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Blog', blogSchema);
