/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'adobe-blue': '#00A4E4',
        'adobe-dark': '#1E1E1E',
        'adobe-gray': '#2D2D2D',
        'adobe-light-gray': '#3A3A3A',
      },
    },
  },
  plugins: [],
}

