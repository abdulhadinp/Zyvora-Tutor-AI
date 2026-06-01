import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{ts,tsx,mdx}',
    './app/**/*.{ts,tsx,mdx}',
    './components/**/*.{ts,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EDF3FB',
          100: '#D0E4F5',
          500: '#1558A0',
          600: '#0D3D73',
          700: '#092B52'
        },
        green: {
          50: '#EAF4DE',
          600: '#2D6A0F'
        },
        amber: {
          50: '#FEF3C7',
          500: '#D97706'
        },
        slate: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          400: '#94A3B8',
          500: '#64748B',
          700: '#334155',
          900: '#0F172A'
        }
      },
      boxShadow: {
        soft: '0 8px 30px rgba(15, 23, 42, 0.06)'
      },
      borderRadius: {
        xl: '0.875rem'
      }
    }
  },
  plugins: []
};

export default config;