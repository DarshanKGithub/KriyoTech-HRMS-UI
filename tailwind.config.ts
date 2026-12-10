import type { Config } from 'tailwindcss';
import { brand } from './lib/brand';

const config: Config = {
  // KriyoHR's selected TailAdmin theme is light; OS dark preference must not
  // switch the application shell or product screens to a second theme.
  darkMode: 'class',
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}', './features/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Outfit', 'sans-serif'], outfit: ['Outfit', 'sans-serif'] },
      colors: {
        primary: brand.colors.primary,
        primaryLight: brand.colors.primaryLight,
        secondary: brand.colors.ink,
        ink: brand.colors.ink,
        lime: brand.colors.lime,
        success: { DEFAULT: brand.colors.success, 50: '#ecfdf3', 100: '#d1fadf', 200: '#a6f4c5', 300: '#6ce9a6', 400: '#32d583', 500: '#12b76a', 600: brand.colors.success, 700: '#027a48', 800: '#05603a', 900: '#054f31' },
        warning: { DEFAULT: brand.colors.warning, 50: '#fffaeb', 100: '#fef0c7', 200: '#fedf89', 300: '#fec84b', 400: '#fdb022', 500: '#f79009', 600: brand.colors.warning, 700: '#b54708', 800: '#93370d', 900: '#7a2e0e' },
        error: { DEFAULT: brand.colors.error, 50: '#fef3f2', 100: '#fee4e2', 200: '#fecdca', 300: '#fda29b', 400: '#f97066', 500: '#f04438', 600: brand.colors.error, 700: '#b42318', 800: '#912018', 900: '#7a271a' },
        info: { DEFAULT: brand.colors.info, 50: '#eff8ff', 100: '#d1e9ff', 200: '#b2ddff', 300: '#84caff', 400: '#53b1fd', 500: '#2e90fa', 600: brand.colors.info, 700: '#175cd3', 800: '#1849a9', 900: '#194185' },
        'blue-light': { 50: '#f0f9ff', 100: '#e0f2fe', 200: '#b9e6fe', 300: '#7cd4fd', 400: '#36bffa', 500: '#0ba5ec', 600: '#0086c9', 700: '#026aa2', 800: '#065986', 900: '#0b4a6f' },
        surface: brand.colors.surface,
        canvas: brand.colors.canvas,
        line: brand.colors.border,
        muted: brand.colors.muted,
        brand: {
          50: '#ecf3ff', 100: '#dde9ff', 200: '#c2d6ff', 300: '#9cb9ff',
          400: '#7592ff', 500: '#465fff', 600: '#3641f5', 700: '#2a31d8',
          800: '#252dae', 900: '#262e89', 950: '#161950',
        },
      },
      boxShadow: {
        soft: brand.shadow,
        panel: '0 4px 8px -2px rgba(16, 24, 40, 0.1), 0 2px 4px -2px rgba(16, 24, 40, 0.06)',
        'theme-lg': '0 12px 16px -4px rgba(16,24,40,.08), 0 4px 6px -2px rgba(16,24,40,.03)',
        'theme-xs': '0 1px 2px rgba(16, 24, 40, 0.05)',
      },
      ringWidth: { 3: '3px' },
      backgroundImage: {
        'hero-grid': 'radial-gradient(circle at 1px 1px, rgba(70, 95, 255, 0.1) 1px, transparent 0)',
        'hero-glow': 'radial-gradient(circle at top right, rgba(70, 95, 255, 0.12), transparent 38%), radial-gradient(circle at left bottom, rgba(16, 24, 40, 0.05), transparent 42%)',
      },
    },
  },
  plugins: [],
};

export default config;
