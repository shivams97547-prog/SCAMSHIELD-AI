/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        abyss: {
          950: '#080D18',
          900: '#0D1525',
          850: '#111D30',
          800: '#16243B',
          700: '#1E2D47',
        },
        electric: {
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          glow: '#3B82F6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        cyber: '0 0 0 1px rgba(59, 130, 246, 0.14), 0 14px 36px -18px rgba(15, 23, 42, 0.85)',
        'cyber-strong': '0 4px 20px -4px rgba(59, 130, 246, 0.45)',
      },
    },
  },
  plugins: [],
};
