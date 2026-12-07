/** @type {import('tailwindcss').Config} */

// Eclipsecare design tokens.
// The palette comes from the logo: slate navy (#394F6F) and ice blue (#D5E6FF),
// with one warm accent used sparingly for emphasis and keyboard focus.
// Every colour used on the site should come from one of the scales below:
//   primary – brand navy (buttons, links, headings on tints)
//   accent  – warm amber (highlights, cautions, focus rings)
//   success – eucalyptus green (confirmations, "do" lists)
//   error   – brick red (emergencies, warnings, "don't" lists)
//   gray    – navy-tinted neutrals (text, borders, backgrounds)
//   tone    – the topic colour of the current page or card (see src/config/tones.ts).
//             It is for tints, icons and accents only: 50/100 backgrounds, 200/500
//             borders and shapes, 600 icons, 700/900 text and solid fills.
const tone = (shade) => `rgb(var(--tone-${shade}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        tone: { 50: tone(50), 100: tone(100), 200: tone(200), 500: tone(500), 600: tone(600), 700: tone(700), 900: tone(900) },
        primary: {
          50: '#f4f7fb',
          100: '#e6eef8',
          200: '#d5e6ff',
          300: '#a9c1e0',
          400: '#7c97bc',
          500: '#58749b',
          600: '#445f84',
          700: '#394f6f',
          800: '#2a3b56',
          900: '#1c2a40',
          950: '#121c2d',
        },
        accent: {
          50: '#fff9eb',
          100: '#feefc7',
          200: '#fddf8f',
          300: '#facb57',
          400: '#f5b83d',
          500: '#e39e1a',
          600: '#b97a0c',
          700: '#8f5c0a',
          800: '#6f470d',
          900: '#54360f',
        },
        success: {
          50: '#eef6f2',
          100: '#d7eadf',
          200: '#b0d5c2',
          300: '#82baa0',
          400: '#559c7e',
          500: '#3a8266',
          600: '#2e6b57',
          700: '#265646',
          800: '#1f4539',
          900: '#18352c',
        },
        error: {
          50: '#fdf1ef',
          100: '#fadfdb',
          200: '#f3bdb6',
          300: '#e9958b',
          400: '#db6b5e',
          500: '#c8463a',
          600: '#ae2e24',
          700: '#8f241c',
          800: '#731f19',
          900: '#5a1a15',
        },
        gray: {
          50: '#f6f8fb',
          100: '#edf1f6',
          200: '#dde4ec',
          300: '#c5cfdb',
          400: '#94a2b5',
          500: '#66758a',
          600: '#4b596d',
          700: '#374559',
          800: '#253146',
          900: '#16233a',
          950: '#0e1727',
        },
      },
      fontFamily: {
        sans: [
          '"Lexend Variable"',
          '"Lexend"',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
      // One quiet elevation language: a hairline outline, with a soft drop
      // shadow only for things that really float (menus, dialogs).
      boxShadow: {
        sm: '0 0 0 1px rgb(22 35 58 / 0.08)',
        DEFAULT: '0 0 0 1px rgb(22 35 58 / 0.08)',
        md: '0 0 0 1px rgb(22 35 58 / 0.08)',
        lg: '0 0 0 1px rgb(22 35 58 / 0.08), 0 2px 6px rgb(22 35 58 / 0.05)',
        xl: '0 0 0 1px rgb(22 35 58 / 0.08), 0 8px 24px rgb(22 35 58 / 0.10)',
        '2xl': '0 0 0 1px rgb(22 35 58 / 0.08), 0 16px 40px rgb(22 35 58 / 0.14)',
        soft: '0 0 0 1px rgb(22 35 58 / 0.08)',
        card: '0 0 0 1px rgb(22 35 58 / 0.08)',
        hover: '0 0 0 1px rgb(22 35 58 / 0.16)',
      },
      borderRadius: {
        lg: '0.5rem',
        xl: '0.625rem',
        '2xl': '0.75rem',
        '3xl': '1rem',
      },
      // Small print stays readable: the smallest size is about 14px.
      fontSize: {
        xs: ['0.8125rem', { lineHeight: '1.25rem' }],
      },
      maxWidth: {
        measure: '68ch',
      },
      spacing: {
        18: '4.5rem',
        22: '5.5rem',
      },
    },
  },
  plugins: [],
};
