const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
    return nodemailer.createTransporter({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: process.env.EMAIL_PORT == 465, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

// Send email
const sendEmail = async (options) => {
    try {
        const transporter = createTransporter();

        const message = {
            from: `${process.env.EMAIL_FROM || 'Super Blogging'} <${process.env.EMAIL_USER}>`,
            to: options.email,
            subject: options.subject,
            text: options.message,
            html: options.html || options.message
        };

        const info = await transporter.sendMail(message);
        console.log('Email sent successfully:', info.messageId);
        return info;
    } catch (error) {
        console.error('Email sending failed:', error);
        throw error;
    }
};

// Email templates
const emailTemplates = {
    blogApproved: (blogTitle, blogSlug) => ({
        subject: '🎉 Your blog post has been approved!',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Great news!</h2>
        <p>Your blog post "<strong>${blogTitle}</strong>" has been approved and is now live on our platform.</p>
        <p>You can view your published post by clicking the link below:</p>
        <a href="${process.env.FRONTEND_URL}/blog/${blogSlug}" 
           style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0;">
          View Your Post
        </a>
        <p>Thank you for contributing to our community!</p>
        <p>Best regards,<br>The Super Blogging Team</p>
      </div>
    `
    }),

    blogRejected: (blogTitle, rejectionReason) => ({
        subject: 'Your blog submission needs revision',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Blog Submission Update</h2>
        <p>Thank you for your submission "<strong>${blogTitle}</strong>".</p>
        <p>Unfortunately, we couldn't approve it at this time. Here's the feedback:</p>
        <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 12px; margin: 16px 0;">
          <p style="margin: 0;"><strong>Reason:</strong> ${rejectionReason}</p>
        </div>
        <p>Please review the feedback and feel free to make the necessary changes and resubmit your post.</p>
        <a href="${process.env.FRONTEND_URL}/dashboard" 
           style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0;">
          Go to Dashboard
        </a>
        <p>We appreciate your understanding and look forward to your revised submission.</p>
        <p>Best regards,<br>The Super Blogging Team</p>
      </div>
    `
    }),

    welcomeEmail: (userName) => ({
        subject: 'Welcome to Super Blogging Platform!',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Welcome to Super Blogging, ${userName}! 🚀</h2>
        <p>We're excited to have you join our community of developers and tech enthusiasts.</p>
        <p>Here's what you can do next:</p>
        <ul style="line-height: 1.6;">
          <li>Complete your profile with a bio and social links</li>
          <li>Start writing your first blog post</li>
          <li>Explore trending content from the community</li>
          <li>Engage with other authors through comments and likes</li>
        </ul>
        <a href="${process.env.FRONTEND_URL}/dashboard" 
           style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0;">
          Get Started
        </a>
        <p>If you have any questions, feel free to reach out to us.</p>
        <p>Happy blogging!<br>The Super Blogging Team</p>
      </div>
    `
    })
};

module.exports = {
    sendEmail,
    emailTemplates
};
