import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    const footerSections = [
        {
            title: 'Platform',
            links: [
                { name: 'Home', href: '/' },
                { name: 'Blogs', href: '/blogs' },
                { name: 'Write', href: '/create-blog' },
                { name: 'Trending', href: '/blogs?trending=true' },
            ],
        },
        {
            title: 'Categories',
            links: [
                { name: 'Technology', href: '/blogs?category=Technology' },
                { name: 'Programming', href: '/blogs?category=Programming' },
                { name: 'Web Development', href: '/blogs?category=Web%20Development' },
                { name: 'AI/ML', href: '/blogs?category=AI/ML' },
            ],
        },
        {
            title: 'Company',
            links: [
                { name: 'About', href: '#' },
                { name: 'Contact', href: '#' },
                { name: 'Privacy Policy', href: '#' },
                { name: 'Terms of Service', href: '#' },
            ],
        },
    ];

    return (
        <footer className="bg-gray-900 text-gray-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {/* Brand Section */}
                    <div className="col-span-1 lg:col-span-1">
                        <div className="flex items-center space-x-2 mb-4">
                            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-lg">S</span>
                            </div>
                            <span className="text-xl font-bold text-white">Super Blogging</span>
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            A modern blogging platform for developers and tech enthusiasts to share knowledge,
                            insights, and connect with the community.
                        </p>
                        <div className="mt-6">
                            <p className="text-sm text-gray-500">
                                Built with ❤️ for the community
                            </p>
                        </div>
                    </div>

                    {/* Footer Links */}
                    {footerSections.map((section) => (
                        <div key={section.title}>
                            <h3 className="text-white font-semibold mb-4">{section.title}</h3>
                            <ul className="space-y-3">
                                {section.links.map((link) => (
                                    <li key={link.name}>
                                        <Link
                                            to={link.href}
                                            className="text-gray-400 hover:text-white transition-colors duration-200 text-sm"
                                        >
                                            {link.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Bottom Section */}
                <div className="border-t border-gray-800 mt-12 pt-8">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                        <p className="text-gray-400 text-sm">
                            © {currentYear} Super Blogging Platform. All rights reserved.
                        </p>

                        <div className="flex items-center space-x-6 mt-4 md:mt-0">
                            <span className="text-gray-500 text-sm">Made with ❤️ using MERN Stack</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
