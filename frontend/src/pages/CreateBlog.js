import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from 'react-query';
import {
    PhotoIcon,
    EyeIcon,
    DocumentTextIcon,
    TagIcon,
    FolderIcon,
    CheckIcon,
    XMarkIcon
} from '@heroicons/react/24/outline';
import { blogAPI } from '../services/api';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const CATEGORIES = [
    'Technology', 'Programming', 'Web Development', 'Mobile Development',
    'Data Science', 'Machine Learning', 'Design', 'Startup', 'Business',
    'Career', 'Tutorial', 'Opinion', 'News', 'Review', 'Other'
];

const CreateBlog = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const [previewMode, setPreviewMode] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        content: '',
        excerpt: '',
        category: '',
        tags: '',
        featuredImage: null,
        status: 'draft'
    });

    const [errors, setErrors] = useState({});

    const createBlogMutation = useMutation(blogAPI.createBlog, {
        onSuccess: (data) => {
            navigate(`/blog/${data.slug}`);
        },
        onError: (error) => {
            setErrors(error.response?.data?.errors || { general: error.message });
        }
    });

    const validateForm = () => {
        const newErrors = {};

        if (!formData.title.trim()) {
            newErrors.title = 'Title is required';
        } else if (formData.title.length < 5) {
            newErrors.title = 'Title must be at least 5 characters long';
        } else if (formData.title.length > 200) {
            newErrors.title = 'Title must be less than 200 characters';
        }

        if (!formData.content.trim()) {
            newErrors.content = 'Content is required';
        } else if (formData.content.length < 100) {
            newErrors.content = 'Content must be at least 100 characters long';
        }

        if (!formData.category) {
            newErrors.category = 'Category is required';
        }

        if (!formData.excerpt.trim()) {
            newErrors.excerpt = 'Excerpt is required';
        } else if (formData.excerpt.length > 300) {
            newErrors.excerpt = 'Excerpt must be less than 300 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        const submitData = new FormData();
        submitData.append('title', formData.title);
        submitData.append('content', formData.content);
        submitData.append('excerpt', formData.excerpt);
        submitData.append('category', formData.category);
        submitData.append('status', formData.status);

        if (formData.tags) {
            const tagsArray = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
            submitData.append('tags', JSON.stringify(tagsArray));
        }

        if (formData.featuredImage) {
            submitData.append('featuredImage', formData.featuredImage);
        }

        createBlogMutation.mutate(submitData);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const handleImageUpload = (file) => {
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            setErrors(prev => ({ ...prev, featuredImage: 'Please select a valid image file' }));
            return;
        }

        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            setErrors(prev => ({ ...prev, featuredImage: 'Image size must be less than 5MB' }));
            return;
        }

        setFormData(prev => ({ ...prev, featuredImage: file }));

        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
            setImagePreview(e.target.result);
        };
        reader.readAsDataURL(file);

        // Clear error
        if (errors.featuredImage) {
            setErrors(prev => ({ ...prev, featuredImage: null }));
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        const files = e.dataTransfer.files;
        if (files && files[0]) {
            handleImageUpload(files[0]);
        }
    };

    const renderPreview = () => (
        <div className="max-w-4xl mx-auto">
            <article className="bg-white dark:bg-dark-100 rounded-xl shadow-lg overflow-hidden">
                {imagePreview && (
                    <div className="aspect-video">
                        <img
                            src={imagePreview}
                            alt={formData.title}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                <div className="p-8">
                    <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-dark-400 mb-4">
                        <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-full">
                            {formData.category}
                        </span>
                        <time>{new Date().toLocaleDateString()}</time>
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900 dark:text-dark-700 mb-4">
                        {formData.title || 'Your Blog Title'}
                    </h1>

                    <p className="text-xl text-gray-600 dark:text-dark-500 mb-6 leading-relaxed">
                        {formData.excerpt || 'Your blog excerpt will appear here...'}
                    </p>

                    <div className="prose prose-lg max-w-none dark:prose-invert">
                        {formData.content.split('\n').map((paragraph, index) => (
                            paragraph.trim() ? (
                                <p key={index} className="mb-4">{paragraph}</p>
                            ) : (
                                <br key={index} />
                            )
                        ))}
                    </div>

                    {formData.tags && (
                        <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-gray-200 dark:border-dark-300">
                            {formData.tags.split(',').map((tag, index) => (
                                tag.trim() && (
                                    <span
                                        key={index}
                                        className="px-3 py-1 bg-gray-100 dark:bg-dark-200 text-gray-600 dark:text-dark-600 rounded-full text-sm"
                                    >
                                        #{tag.trim()}
                                    </span>
                                )
                            ))}
                        </div>
                    )}
                </div>
            </article>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-50 py-8">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-dark-700 mb-2">
                        Create New Blog Post
                    </h1>
                    <p className="text-gray-600 dark:text-dark-500">
                        Share your thoughts and ideas with the world
                    </p>
                </div>

                {/* Toggle Buttons */}
                <div className="flex justify-center mb-8">
                    <div className="bg-white dark:bg-dark-100 rounded-lg p-1 shadow-sm border border-gray-200 dark:border-dark-300">
                        <button
                            type="button"
                            onClick={() => setPreviewMode(false)}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${!previewMode
                                    ? 'bg-primary-600 text-white shadow-sm'
                                    : 'text-gray-700 dark:text-dark-600 hover:text-gray-900 dark:hover:text-dark-700'
                                }`}
                        >
                            <DocumentTextIcon className="h-4 w-4 inline mr-2" />
                            Write
                        </button>
                        <button
                            type="button"
                            onClick={() => setPreviewMode(true)}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${previewMode
                                    ? 'bg-primary-600 text-white shadow-sm'
                                    : 'text-gray-700 dark:text-dark-600 hover:text-gray-900 dark:hover:text-dark-700'
                                }`}
                        >
                            <EyeIcon className="h-4 w-4 inline mr-2" />
                            Preview
                        </button>
                    </div>
                </div>

                {previewMode ? renderPreview() : (
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Main Content */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* Title */}
                                <div>
                                    <label htmlFor="title" className="label">
                                        Blog Title *
                                    </label>
                                    <input
                                        type="text"
                                        id="title"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        placeholder="Enter an engaging title for your blog post"
                                        className={`input ${errors.title ? 'input-error' : ''}`}
                                        maxLength={200}
                                    />
                                    {errors.title && (
                                        <p className="error-message">{errors.title}</p>
                                    )}
                                    <p className="mt-1 text-sm text-gray-500 dark:text-dark-400">
                                        {formData.title.length}/200 characters
                                    </p>
                                </div>

                                {/* Excerpt */}
                                <div>
                                    <label htmlFor="excerpt" className="label">
                                        Blog Excerpt *
                                    </label>
                                    <textarea
                                        id="excerpt"
                                        name="excerpt"
                                        rows={3}
                                        value={formData.excerpt}
                                        onChange={handleInputChange}
                                        placeholder="Write a brief summary of your blog post (this will appear in blog previews)"
                                        className={`input ${errors.excerpt ? 'input-error' : ''}`}
                                        maxLength={300}
                                    />
                                    {errors.excerpt && (
                                        <p className="error-message">{errors.excerpt}</p>
                                    )}
                                    <p className="mt-1 text-sm text-gray-500 dark:text-dark-400">
                                        {formData.excerpt.length}/300 characters
                                    </p>
                                </div>

                                {/* Content */}
                                <div>
                                    <label htmlFor="content" className="label">
                                        Blog Content *
                                    </label>
                                    <textarea
                                        id="content"
                                        name="content"
                                        rows={15}
                                        value={formData.content}
                                        onChange={handleInputChange}
                                        placeholder="Write your blog content here... Use line breaks to separate paragraphs."
                                        className={`input font-mono text-sm ${errors.content ? 'input-error' : ''}`}
                                    />
                                    {errors.content && (
                                        <p className="error-message">{errors.content}</p>
                                    )}
                                    <p className="mt-1 text-sm text-gray-500 dark:text-dark-400">
                                        {formData.content.length} characters (minimum 100)
                                    </p>
                                </div>
                            </div>

                            {/* Sidebar */}
                            <div className="space-y-6">
                                {/* Category */}
                                <div className="card p-6">
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-dark-700 mb-4 flex items-center">
                                        <FolderIcon className="h-5 w-5 mr-2" />
                                        Category *
                                    </h3>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        className={`input ${errors.category ? 'input-error' : ''}`}
                                    >
                                        <option value="">Select a category</option>
                                        {CATEGORIES.map(category => (
                                            <option key={category} value={category}>
                                                {category}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.category && (
                                        <p className="error-message">{errors.category}</p>
                                    )}
                                </div>

                                {/* Tags */}
                                <div className="card p-6">
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-dark-700 mb-4 flex items-center">
                                        <TagIcon className="h-5 w-5 mr-2" />
                                        Tags
                                    </h3>
                                    <input
                                        type="text"
                                        name="tags"
                                        value={formData.tags}
                                        onChange={handleInputChange}
                                        placeholder="javascript, react, tutorial"
                                        className="input"
                                    />
                                    <p className="mt-2 text-sm text-gray-500 dark:text-dark-400">
                                        Separate tags with commas. Tags help readers find your content.
                                    </p>
                                </div>

                                {/* Featured Image */}
                                <div className="card p-6">
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-dark-700 mb-4 flex items-center">
                                        <PhotoIcon className="h-5 w-5 mr-2" />
                                        Featured Image
                                    </h3>

                                    {imagePreview ? (
                                        <div className="space-y-4">
                                            <div className="relative">
                                                <img
                                                    src={imagePreview}
                                                    alt="Preview"
                                                    className="w-full h-32 object-cover rounded-lg"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setImagePreview(null);
                                                        setFormData(prev => ({ ...prev, featuredImage: null }));
                                                    }}
                                                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                                                >
                                                    <XMarkIcon className="h-4 w-4" />
                                                </button>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="w-full btn-outline"
                                            >
                                                Change Image
                                            </button>
                                        </div>
                                    ) : (
                                        <div
                                            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${dragActive
                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10'
                                                    : 'border-gray-300 dark:border-dark-300 hover:border-primary-400'
                                                }`}
                                            onDragEnter={handleDrag}
                                            onDragLeave={handleDrag}
                                            onDragOver={handleDrag}
                                            onDrop={handleDrop}
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            <PhotoIcon className="h-12 w-12 mx-auto text-gray-400 dark:text-dark-400 mb-4" />
                                            <p className="text-sm text-gray-600 dark:text-dark-500">
                                                Click to upload or drag and drop
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-dark-400 mt-1">
                                                PNG, JPG, GIF up to 5MB
                                            </p>
                                        </div>
                                    )}

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e.target.files?.[0])}
                                        className="hidden"
                                    />

                                    {errors.featuredImage && (
                                        <p className="error-message">{errors.featuredImage}</p>
                                    )}
                                </div>

                                {/* Publish Options */}
                                <div className="card p-6">
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-dark-700 mb-4">
                                        Publish Options
                                    </h3>
                                    <div className="space-y-3">
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="status"
                                                value="draft"
                                                checked={formData.status === 'draft'}
                                                onChange={handleInputChange}
                                                className="mr-2"
                                            />
                                            <span className="text-sm text-gray-700 dark:text-dark-600">
                                                Save as Draft
                                            </span>
                                        </label>
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="status"
                                                value="published"
                                                checked={formData.status === 'published'}
                                                onChange={handleInputChange}
                                                className="mr-2"
                                            />
                                            <span className="text-sm text-gray-700 dark:text-dark-600">
                                                Publish Immediately
                                            </span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Error Messages */}
                        {errors.general && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                                <p className="text-red-600 dark:text-red-400">{errors.general}</p>
                            </div>
                        )}

                        {/* Submit Button */}
                        <div className="flex justify-end space-x-4">
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="btn-outline"
                                disabled={createBlogMutation.isLoading}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={createBlogMutation.isLoading}
                                className="btn-gradient"
                            >
                                {createBlogMutation.isLoading ? (
                                    <>
                                        <LoadingSpinner size="small" />
                                        <span className="ml-2">
                                            {formData.status === 'published' ? 'Publishing...' : 'Saving...'}
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <CheckIcon className="h-4 w-4 mr-2" />
                                        {formData.status === 'published' ? 'Publish Blog' : 'Save Draft'}
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default CreateBlog;
