/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: '#0066ff',
          hover: '#0052cc',
          light: '#e6f0ff',
        },
        success: '#00c853',
        error: '#e53935',
        warning: '#ff9800',
        info: '#2196f3',
      },
    },
  },
  plugins: [],
}
