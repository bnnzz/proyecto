/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        savia: {
          cream: '#FAF9F6',
          sand: '#F2EEE7',
          border: '#E5DFD3',
          sage: '#2F4538',
          'sage-dark': '#23342A',
          'sage-soft': '#E7EDE9',
          charcoal: '#1C1C1C',
          muted: '#696660',
          terracotta: '#C47A5E',
          'terracotta-soft': '#F6EAE4',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        editorial: '0 20px 50px -24px rgba(28, 28, 28, 0.14)',
        soft: '0 8px 30px -12px rgba(47, 69, 56, 0.10)',
      },
    },
  },
  plugins: [],
};
