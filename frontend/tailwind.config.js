/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#10B981', // Verde principal
          dark: '#059669',
          light: '#34D399',
        },
        secondary: {
          DEFAULT: '#9B59B6', // Roxo para categorias
        },
      },
    },
  },
  plugins: [],
}
