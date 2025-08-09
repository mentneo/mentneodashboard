/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class', // This ensures dark mode works with classes
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f8ff',
          100: '#e0f0ff',
          200: '#c0e0ff',
          300: '#80c0ff',
          400: '#40a0ff',
          500: '#0080ff',
          600: '#0060cc',
          700: '#004099',
          800: '#002066',
          900: '#001033',
        },
        secondary: {
          50: '#f5f0ff',
          100: '#ebe0ff',
          200: '#d6c0ff',
          300: '#b080ff',
          400: '#9040ff',
          500: '#7000ff',
          600: '#5000cc',
          700: '#400099',
          800: '#300066',
          900: '#100033',
        },
        dark: {
          100: '#d5d5d8',
          200: '#ababb1',
          300: '#82828b',
          400: '#58586e',
          500: '#363645',
          600: '#2d2d3b',
          700: '#252531',
          800: '#1e1e2f',
          900: '#0f0f1a',
        }
      },
      boxShadow: {
        'glass': '0 4px 30px rgba(0, 0, 0, 0.1)',
        'glass-dark': '0 4px 30px rgba(0, 0, 0, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    }
  },
  plugins: [],
}
