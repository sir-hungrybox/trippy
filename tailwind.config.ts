import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        trippy: {
          accent: '#D4952B',
          'accent-light': '#E8B960',
          success: '#34A853',
          warning: '#EA4335',
          surface: '#F5F5F7',
          'dark-bg': '#1A1A2E',
          'dark-surface': '#252540',
          'text-primary': '#1D1D1F',
          'text-secondary': '#6E6E73',
        },
      },
      borderRadius: {
        '2.5xl': '20px',
      },
    },
  },
  plugins: [],
};

export default config;
