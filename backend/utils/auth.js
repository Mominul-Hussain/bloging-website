const jwt = require('jsonwebtoken');

// Generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || '7d'
    });
};

// Send token response
const sendTokenResponse = (user, statusCode, res) => {
    // Create token
    const token = generateToken(user._id);

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
    };

    // Set expiration time
    if (process.env.JWT_EXPIRE) {
        const expire = process.env.JWT_EXPIRE;
        const expireTime = expire.includes('d')
            ? parseInt(expire) * 24 * 60 * 60 * 1000
            : parseInt(expire) * 60 * 60 * 1000;

        options.expires = new Date(Date.now() + expireTime);
    }

    res.status(statusCode)
        .cookie('token', token, options)
        .json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                bio: user.bio,
                socialLinks: user.socialLinks,
                emailVerified: user.emailVerified,
                blogsCount: user.blogsCount,
                totalViews: user.totalViews,
                totalLikes: user.totalLikes,
                createdAt: user.createdAt
            }
        });
};

module.exports = {
    generateToken,
    sendTokenResponse
};
