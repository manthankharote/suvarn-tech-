/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'gold-primary': '#C9922A',
        'gold-light': '#F5C842',
        'gold-dark': '#7B5A1E',
        'bg-dark': '#0A0A0A',
        'bg-card': '#141414',
        'bg-elevated': '#1E1A14',
        'text-primary': '#F5F0E8',
        'text-secondary': '#A09070',
        'success': '#2ECC71',
        'danger': '#E74C3C',
        'warning': '#F39C12',
        'border-gold': 'rgba(201,146,42,0.2)',
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
