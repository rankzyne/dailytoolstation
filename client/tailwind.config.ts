import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/data/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-plus-jakarta)', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#315CFF',
          hover: '#2548DB',
          secondary: '#2563EB',
        },
        accent: {
          purple: '#6548F5',
        },
        heading: '#0B1026',
        body: '#475569',
        muted: '#64748B',
        surface: {
          DEFAULT: '#FFFFFF',
          secondary: '#F8FAFC',
          blue: '#EFF4FF',
        },
        border: {
          DEFAULT: '#E2E8F0',
        },
        success: '#16A34A',
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02)',
        'card-hover': '0 10px 25px -5px rgba(49, 92, 255, 0.08), 0 4px 10px -2px rgba(15, 23, 42, 0.04)',
        search: '0 8px 30px rgba(15, 23, 42, 0.06)',
      },
    },
  },
  plugins: [],
};

export default config;
