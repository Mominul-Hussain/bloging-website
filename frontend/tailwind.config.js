/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            colors: {
                primary: {
                    50: '#f3f0ff',
                    100: '#e9e2ff',
                    200: '#d6ccff',
                    300: '#b8a5ff',
                    400: '#9575ff',
                    500: '#7c3aed',
                    600: '#6d28d9',
                    700: '#5b21b6',
                    800: '#4c1d95',
                    900: '#3c1677',
                    950: '#2e1065',
                },
                purple: {
                    50: '#faf5ff',
                    100: '#f3e8ff',
                    200: '#e9d5ff',
                    300: '#d8b4fe',
                    400: '#c084fc',
                    500: '#a855f7',
                    600: '#9333ea',
                    700: '#7c3aed',
                    800: '#6b21d6',
                    900: '#581c87',
                    950: '#3b0764',
                },
                dark: {
                    50: '#18181b',
                    100: '#27272a',
                    200: '#3f3f46',
                    300: '#52525b',
                    400: '#71717a',
                    500: '#a1a1aa',
                    600: '#d4d4d8',
                    700: '#e4e4e7',
                    800: '#f4f4f5',
                    900: '#fafafa',
                },
                gray: {
                    50: '#f9fafb',
                    100: '#f3f4f6',
                    200: '#e5e7eb',
                    300: '#d1d5db',
                    400: '#9ca3af',
                    500: '#6b7280',
                    600: '#4b5563',
                    700: '#374151',
                    800: '#1f2937',
                    900: '#111827',
                }
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-in-out',
                'slide-up': 'slideUp 0.3s ease-out',
                'pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'gradient': 'gradient 15s ease infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                gradient: {
                    '0%, 100%': {
                        'background-size': '200% 200%',
                        'background-position': 'left center'
                    },
                    '50%': {
                        'background-size': '200% 200%',
                        'background-position': 'right center'
                    },
                },
            },
            typography: {
                DEFAULT: {
                    css: {
                        maxWidth: 'none',
                        color: '#374151',
                        lineHeight: '1.7',
                        p: {
                            marginTop: '1.25em',
                            marginBottom: '1.25em',
                        },
                        h1: {
                            color: '#111827',
                            fontWeight: '700',
                            fontSize: '2.25rem',
                            marginTop: '2em',
                            marginBottom: '1em',
                            lineHeight: '1.2',
                        },
                        h2: {
                            color: '#111827',
                            fontWeight: '600',
                            fontSize: '1.875rem',
                            marginTop: '2em',
                            marginBottom: '1em',
                            lineHeight: '1.3',
                        },
                        h3: {
                            color: '#111827',
                            fontWeight: '600',
                            fontSize: '1.5rem',
                            marginTop: '1.6em',
                            marginBottom: '0.8em',
                            lineHeight: '1.4',
                        },
                        'blockquote p:first-of-type::before': false,
                        'blockquote p:last-of-type::after': false,
                        blockquote: {
                            borderLeftWidth: '4px',
                            borderLeftColor: '#7c3aed',
                            backgroundColor: '#f8fafc',
                            padding: '1rem',
                            marginTop: '1.6em',
                            marginBottom: '1.6em',
                            fontStyle: 'normal',
                        },
                        code: {
                            backgroundColor: '#f1f5f9',
                            padding: '0.2em 0.4em',
                            borderRadius: '0.25rem',
                            fontSize: '0.875em',
                            fontWeight: '600',
                        },
                        'code::before': false,
                        'code::after': false,
                        pre: {
                            backgroundColor: '#1e293b',
                            color: '#e2e8f0',
                            padding: '1rem',
                            borderRadius: '0.5rem',
                            overflow: 'auto',
                            fontSize: '0.875em',
                            lineHeight: '1.7',
                        },
                        'pre code': {
                            backgroundColor: 'transparent',
                            padding: '0',
                            color: 'inherit',
                            fontSize: 'inherit',
                            fontWeight: '400',
                        },
                        a: {
                            color: '#7c3aed',
                            textDecoration: 'none',
                            fontWeight: '500',
                            '&:hover': {
                                color: '#5b21b6',
                                textDecoration: 'underline',
                            },
                        },
                        ul: {
                            marginTop: '1.25em',
                            marginBottom: '1.25em',
                        },
                        ol: {
                            marginTop: '1.25em',
                            marginBottom: '1.25em',
                        },
                        li: {
                            marginTop: '0.5em',
                            marginBottom: '0.5em',
                        },
                    },
                },
                dark: {
                    css: {
                        color: '#e4e4e7',
                        '[class~="lead"]': {
                            color: '#d4d4d8',
                        },
                        a: {
                            color: '#a855f7',
                            '&:hover': {
                                color: '#c084fc',
                            },
                        },
                        strong: {
                            color: '#f4f4f5',
                        },
                        'ol[type="A"] > li::before': {
                            color: '#a1a1aa',
                        },
                        'ol[type="a"] > li::before': {
                            color: '#a1a1aa',
                        },
                        'ol[type="A" s] > li::before': {
                            color: '#a1a1aa',
                        },
                        'ol[type="a" s] > li::before': {
                            color: '#a1a1aa',
                        },
                        'ol[type="I"] > li::before': {
                            color: '#a1a1aa',
                        },
                        'ol[type="i"] > li::before': {
                            color: '#a1a1aa',
                        },
                        'ol[type="I" s] > li::before': {
                            color: '#a1a1aa',
                        },
                        'ol[type="i" s] > li::before': {
                            color: '#a1a1aa',
                        },
                        'ol > li::before': {
                            color: '#a1a1aa',
                        },
                        'ul > li::before': {
                            backgroundColor: '#71717a',
                        },
                        hr: {
                            borderColor: '#3f3f46',
                        },
                        blockquote: {
                            color: '#d4d4d8',
                            borderLeftColor: '#7c3aed',
                            backgroundColor: '#18181b',
                        },
                        h1: {
                            color: '#f4f4f5',
                        },
                        h2: {
                            color: '#f4f4f5',
                        },
                        h3: {
                            color: '#f4f4f5',
                        },
                        h4: {
                            color: '#f4f4f5',
                        },
                        'figure figcaption': {
                            color: '#a1a1aa',
                        },
                        code: {
                            color: '#f4f4f5',
                            backgroundColor: '#27272a',
                        },
                        'a code': {
                            color: '#f4f4f5',
                        },
                        pre: {
                            color: '#e4e4e7',
                            backgroundColor: '#18181b',
                        },
                        thead: {
                            color: '#f4f4f5',
                            borderBottomColor: '#3f3f46',
                        },
                        'tbody tr': {
                            borderBottomColor: '#27272a',
                        },
                    },
                },
            },
        },
    },
    plugins: [
        require('@tailwindcss/typography'),
    ],
}
