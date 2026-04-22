/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta baseada no Figma do Brev.ly (Rocketseat)
        blue: {
          base: '#2C46B1',
          dark: '#2C4091',
        },
        gray: {
          100: '#E4E6EC',
          200: '#CDCFD5',
          300: '#74798B',
          400: '#4D505C',
          500: '#1F2025',
          600: '#17181C',
        },
        white: '#F9F9FB',
        danger: '#B12C4D',
      },
      fontFamily: {
        sans: ['Open Sans', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // xs/sm/md/lg conforme style guide
        xl: ['1.5rem', { lineHeight: '2rem', fontWeight: '700' }],
        lg: ['1.125rem', { lineHeight: '1.5rem', fontWeight: '700' }],
        md: ['0.875rem', { lineHeight: '1.25rem', fontWeight: '600' }],
        sm: ['0.75rem', { lineHeight: '1.125rem', fontWeight: '600' }],
        xs: ['0.625rem', { lineHeight: '0.875rem', fontWeight: '600' }],
      },
    },
  },
  plugins: [],
}
