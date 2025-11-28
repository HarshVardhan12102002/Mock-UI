/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'primary': '#0A0F14',
        'secondary': '#13191F',
        'accent-teal': '#36FFD2',
        'accent-purple': '#C3A3FF',
        'glass': 'rgba(255, 255, 255, 0.05)',
        'glass-border': 'rgba(255, 255, 255, 0.1)',
        'text-primary': '#FFFFFF',
        'text-secondary': 'rgba(255, 255, 255, 0.7)',
        'success': '#00E676',
        'danger': '#FF5252',
      },
      fontFamily: {
        'sans': ['Inter', 'sans-serif'],
      },
      backdropBlur: {
        'xs': '4px',
      },
      boxShadow: {
        'glow': '0 0 15px rgba(54, 255, 210, 0.3)',
        'glow-purple': '0 0 15px rgba(195, 163, 255, 0.3)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
