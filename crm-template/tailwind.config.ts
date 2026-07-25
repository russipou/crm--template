import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F1F2EC',
        ink: '#1B2420',
        surface: '#FFFFFF',
        muted: '#6B7268',
        line: '#DEDFD5',
        forest: {
          50: '#EEF3EE',
          100: '#D3E1D5',
          400: '#4F7A5C',
          500: '#3F6C51',
          600: '#345943',
          700: '#274233',
        },
        rust: {
          100: '#F3DCD3',
          400: '#C15A3C',
          500: '#B5482D',
          600: '#943A24',
        },
        amber: {
          100: '#F6E7C7',
          400: '#C98A2C',
          500: '#B57A22',
        },
      },
      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
      borderRadius: {
        tag: '6px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(27,36,32,0.04), 0 1px 0 rgba(27,36,32,0.03)',
        tag: '0 1px 0 rgba(27,36,32,0.06)',
      },
    },
  },
  plugins: [],
};

export default config;
