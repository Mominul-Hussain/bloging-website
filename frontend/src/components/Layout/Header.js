import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Bars3Icon,
    XMarkIcon,
    MagnifyingGlassIcon,
    PlusIcon,
    UserCircleIcon,
    Cog6ToothIcon,
    ArrowRightOnRectangleIcon,
    ChartBarIcon,
    SunIcon,
    MoonIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Menu, Transition } from '@headlessui/react';

const Header = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { user, isAuthenticated, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const navigation = [
        { name: 'Home', href: '/' },
        { name: 'Blogs', href: '/blogs' },
    ];

    return (
        <header className="bg-white dark:bg-dark-100 shadow-sm border-b border-gray-200 dark:border-dark-300 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                                <span className="text-white font-bold text-lg">V</span>
                            </div>
                            <span className="text-xl font-bold text-gray-900 dark:text-dark-700 bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                                Vibe Blog
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex space-x-8">
                        {navigation.map((item) => (
                            <Link
                                key={item.name}
                                to={item.href}
                                className="text-gray-500 dark:text-dark-500 hover:text-gray-900 dark:hover:text-dark-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                            >
                                {item.name}
                            </Link>
                        ))}
                    </nav>

                    {/* Right side actions */}
                    <div className="flex items-center space-x-4">
                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 text-gray-400 dark:text-dark-400 hover:text-gray-500 dark:hover:text-dark-500 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-dark-200"
                            aria-label="Toggle theme"
                        >
                            {theme === 'dark' ? (
                                <SunIcon className="h-5 w-5" />
                            ) : (
                                <MoonIcon className="h-5 w-5" />
                            )}
                        </button>

                        {/* Search Button */}
                        <button
                            onClick={() => navigate('/blogs')}
                            className="p-2 text-gray-400 dark:text-dark-400 hover:text-gray-500 dark:hover:text-dark-500 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-dark-200"
                        >
                            <MagnifyingGlassIcon className="h-5 w-5" />
                        </button>

                        {isAuthenticated ? (
                            <>
                                {/* Create Blog Button */}
                                <Link
                                    to="/create-blog"
                                    className="hidden sm:inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-lg text-white bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                                >
                                    <PlusIcon className="h-4 w-4 mr-1" />
                                    Write
                                </Link>

                                {/* User Menu */}
                                <Menu as="div" className="relative">
                                    <Menu.Button className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-200 transition-colors">
                                        {user?.avatar ? (
                                            <img
                                                src={user.avatar}
                                                alt={user.name}
                                                className="w-8 h-8 rounded-full object-cover border-2 border-primary-200 dark:border-primary-400"
                                            />
                                        ) : (
                                            <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                                                <span className="text-white text-sm font-medium">
                                                    {user?.name?.charAt(0)?.toUpperCase()}
                                                </span>
                                            </div>
                                        )}
                                        <span className="hidden md:block text-sm font-medium text-gray-700 dark:text-dark-600">
                                            {user?.name}
                                        </span>
                                    </Menu.Button>

                                    <Transition
                                        enter="transition ease-out duration-100"
                                        enterFrom="transform opacity-0 scale-95"
                                        enterTo="transform opacity-100 scale-100"
                                        leave="transition ease-in duration-75"
                                        leaveFrom="transform opacity-100 scale-100"
                                        leaveTo="transform opacity-0 scale-95"
                                    >
                                        <Menu.Items className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-lg bg-white dark:bg-dark-100 py-1 shadow-lg dark:shadow-2xl ring-1 ring-black ring-opacity-5 dark:ring-dark-300 focus:outline-none border dark:border-dark-300">
                                            <Menu.Item>
                                                {({ active }) => (
                                                    <Link
                                                        to="/dashboard"
                                                        className={`${active ? 'bg-gray-100 dark:bg-dark-200' : ''
                                                            } flex items-center px-4 py-2 text-sm text-gray-700 dark:text-dark-600`}
                                                    >
                                                        <ChartBarIcon className="h-4 w-4 mr-2" />
                                                        Dashboard
                                                    </Link>
                                                )}
                                            </Menu.Item>

                                            <Menu.Item>
                                                {({ active }) => (
                                                    <Link
                                                        to="/profile"
                                                        className={`${active ? 'bg-gray-100 dark:bg-dark-200' : ''
                                                            } flex items-center px-4 py-2 text-sm text-gray-700 dark:text-dark-600`}
                                                    >
                                                        <UserCircleIcon className="h-4 w-4 mr-2" />
                                                        Profile
                                                    </Link>
                                                )}
                                            </Menu.Item>

                                            {user?.role === 'admin' && (
                                                <Menu.Item>
                                                    {({ active }) => (
                                                        <Link
                                                            to="/admin"
                                                            className={`${active ? 'bg-gray-100 dark:bg-dark-200' : ''
                                                                } flex items-center px-4 py-2 text-sm text-gray-700 dark:text-dark-600`}
                                                        >
                                                            <Cog6ToothIcon className="h-4 w-4 mr-2" />
                                                            Admin Panel
                                                        </Link>
                                                    )}
                                                </Menu.Item>
                                            )}

                                            <Menu.Item>
                                                {({ active }) => (
                                                    <Link
                                                        to="/settings"
                                                        className={`${active ? 'bg-gray-100 dark:bg-dark-200' : ''
                                                            } flex items-center px-4 py-2 text-sm text-gray-700 dark:text-dark-600`}
                                                    >
                                                        <Cog6ToothIcon className="h-4 w-4 mr-2" />
                                                        Settings
                                                    </Link>
                                                )}
                                            </Menu.Item>

                                            <hr className="my-1 border-gray-200 dark:border-dark-300" />

                                            <Menu.Item>
                                                {({ active }) => (
                                                    <button
                                                        onClick={handleLogout}
                                                        className={`${active ? 'bg-gray-100 dark:bg-dark-200' : ''
                                                            } flex items-center w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-dark-600`}
                                                    >
                                                        <ArrowRightOnRectangleIcon className="h-4 w-4 mr-2" />
                                                        Sign out
                                                    </button>
                                                )}
                                            </Menu.Item>
                                        </Menu.Items>
                                    </Transition>
                                </Menu>
                            </>
                        ) : (
                            <div className="flex items-center space-x-3">
                                <Link
                                    to="/login"
                                    className="text-gray-500 dark:text-dark-500 hover:text-gray-900 dark:hover:text-dark-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                                >
                                    Sign in
                                </Link>
                                <Link
                                    to="/register"
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                                >
                                    Sign up
                                </Link>
                            </div>
                        )}

                        {/* Mobile menu button */}
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="md:hidden p-2 rounded-md text-gray-400 dark:text-dark-400 hover:text-gray-500 dark:hover:text-dark-500 hover:bg-gray-100 dark:hover:bg-dark-200 transition-colors"
                        >
                            {isMenuOpen ? (
                                <XMarkIcon className="h-6 w-6" />
                            ) : (
                                <Bars3Icon className="h-6 w-6" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile menu */}
                {isMenuOpen && (
                    <div className="md:hidden border-t border-gray-200 dark:border-dark-300 py-3">
                        <div className="space-y-1">
                            {navigation.map((item) => (
                                <Link
                                    key={item.name}
                                    to={item.href}
                                    className="block px-3 py-2 rounded-md text-base font-medium text-gray-500 dark:text-dark-500 hover:text-gray-900 dark:hover:text-dark-700 hover:bg-gray-50 dark:hover:bg-dark-200 transition-colors"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    {item.name}
                                </Link>
                            ))}

                            {isAuthenticated && (
                                <>
                                    <Link
                                        to="/create-blog"
                                        className="block px-3 py-2 rounded-md text-base font-medium text-gray-500 dark:text-dark-500 hover:text-gray-900 dark:hover:text-dark-700 hover:bg-gray-50 dark:hover:bg-dark-200 transition-colors"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Write Blog
                                    </Link>
                                    <Link
                                        to="/dashboard"
                                        className="block px-3 py-2 rounded-md text-base font-medium text-gray-500 dark:text-dark-500 hover:text-gray-900 dark:hover:text-dark-700 hover:bg-gray-50 dark:hover:bg-dark-200 transition-colors"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Dashboard
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
