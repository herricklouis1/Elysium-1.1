/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4fb',
          100: '#d6e4f4',
          500: '#1f5fa8',
          600: '#174c88',
          700: '#0f3a6b',
          800: '#0a2c52',
          900: '#061d38',
        },
        gain: '#0f8a4b',
        loss: '#c62828',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
