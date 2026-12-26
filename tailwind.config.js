/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        mahogany: { DEFAULT: '#250902', 2: '#38040e' },
        cherry: '#640d14',
        wine: '#800e13',
        brick: '#ad2831',
        cream: '#faf6f4',
        ink: '#250902',
        muted: '#786765',
        line: '#eadbd8',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(37, 9, 2, 0.06)',
        lift: '0 12px 32px rgba(37, 9, 2, 0.14)',
      },
    },
  },
  plugins: [],
}
