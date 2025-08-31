import React from 'react';
import { cn } from '../../utils/utils';

const LoadingSpinner = ({ size = 'medium', className = '', color = 'primary' }) => {
    const sizeClasses = {
        small: 'w-4 h-4',
        medium: 'w-8 h-8',
        large: 'w-12 h-12',
        xl: 'w-16 h-16',
    };

    const colorClasses = {
        primary: 'text-primary-600',
        white: 'text-white',
        gray: 'text-gray-400',
    };

    return (
        <div className={cn('flex items-center justify-center', className)}>
            <div className={cn(
                'animate-spin rounded-full border-2 border-transparent border-t-current border-r-current',
                sizeClasses[size],
                colorClasses[color]
            )}>
                <span className="sr-only">Loading...</span>
            </div>
        </div>
    );
};

export default LoadingSpinner;
