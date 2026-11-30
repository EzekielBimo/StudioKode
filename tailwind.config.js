/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],
    theme: {
        extend: {
            colors: {
                jet: '#0D0D0D',
                forest: '#224F10',
                ivory: '#EAFFD0',
                lime: '#B0E454',
            },
            fontFamily: {
                serif: ['"Instrument Serif"', '"Cormorant Garamond"', 'Georgia', 'serif'],
                sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
            },
            letterSpacing: {
                'widest-plus': '0.25em',
            },
        },
    },
    plugins: [],
};
