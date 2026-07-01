/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#29ABE2',
          50:  '#EAF7FD',
          100: '#C9ECFA',
          200: '#93D8F5',
          300: '#5DC4F0',
          400: '#29ABE2',
          500: '#1A8EC0',
          600: '#14719A',
          700: '#0E5375',
          800: '#08364F',
          900: '#04192A',
        },
        sot: {
          blue:  '#29ABE2',
          black: '#000000',
          white: '#FFFFFF',
          gray:  '#F5F5F5',
          dark:  '#1A1A1A',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}