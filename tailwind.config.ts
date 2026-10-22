import type { Config } from 'tailwindcss';
import { brand } from './lib/brand';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: { sans: [brand.fontFamily] },
      colors: {
        primary: brand.colors.primary,
        primaryLight: brand.colors.primaryLight,
        secondary: brand.colors.ink,
        success: brand.colors.success,
        warning: brand.colors.warning,
        error: brand.colors.error,
        surface: brand.colors.surface,
        canvas: brand.colors.canvas,
        line: brand.colors.border,
        muted: brand.colors.muted,
        brand: {
          50: '#f0f6f2', 100: '#e4f1eb', 200: '#c9e0d3', 300: '#9bbfaf',
          400: '#6d9989', 500: '#47876e', 600: '#17634f', 700: '#124d3e',
          800: '#103e33', 900: '#172b27', 950: '#10221d',
        },
      },
      boxShadow: { soft: brand.shadow, panel: '0 4px 20px rgba(23, 43, 39, 0.06)' },
      backgroundImage: {
        'hero-grid': 'radial-gradient(circle at 1px 1px, rgba(23, 99, 79, 0.1) 1px, transparent 0)',
        'hero-glow': 'radial-gradient(circle at top right, rgba(23, 99, 79, 0.12), transparent 38%), radial-gradient(circle at left bottom, rgba(23, 43, 39, 0.05), transparent 42%)',
      },
    },
  },
  plugins: [],
};

export default config;
