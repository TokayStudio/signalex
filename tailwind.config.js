/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
      colors: {
        bg: '#F5F5F7',
        card: '#FFFFFF',
        primary: '#1C1C1E',
        secondary: '#8E8E93',
        accent: '#007AFF',
        red: '#FF3B30',
        orange: '#FF9500',
        green: '#34C759',
        blue: '#007AFF',
        purple: '#AF52DE',
      },
      borderRadius: {
        card: '16px',
      },
      boxShadow: {
        card: '0 1px 6px rgba(0,0,0,0.05)',
        'card-md': '0 4px 16px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
}
