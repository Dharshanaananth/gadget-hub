/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,jsx}', './pages/**/*.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        heroNavy: '#050816',
        heroBlue: '#1a4a8c',
        brandBlue: '#1a4a8c',
        neonCyan: '#22d3ee',
        neonBlue: '#38bdf8',
      },
      backgroundImage: {
        'hero-gradient':
          'linear-gradient(135deg, #050816 0%, #0f172a 28%, #1e1b4b 52%, #0c4a6e 78%, #050816 100%)',
        'hero-mesh':
          'radial-gradient(at 20% 30%, rgba(34, 211, 238, 0.18) 0px, transparent 50%), radial-gradient(at 80% 20%, rgba(99, 102, 241, 0.22) 0px, transparent 45%), radial-gradient(at 60% 80%, rgba(37, 99, 235, 0.15) 0px, transparent 50%)',
        'smart-gradient':
          'linear-gradient(135deg, #22d3ee 0%, #38bdf8 35%, #818cf8 70%, #a5b4fc 100%)',
        'cta-primary':
          'linear-gradient(135deg, #22d3ee 0%, #2563eb 50%, #4f46e5 100%)',
      },
      boxShadow: {
        'hero-ring': '0 0 80px rgba(34, 211, 238, 0.35), 0 0 120px rgba(99, 102, 241, 0.2)',
        'hero-cta': '0 8px 32px rgba(34, 211, 238, 0.35), 0 0 0 1px rgba(255,255,255,0.1)',
        'hero-glass':
          '0 24px 64px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
        glass: '0 8px 32px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255,255,255,0.06)',
      },
      animation: {
        'gradient-shift': 'gradient-shift 12s ease infinite',
        'hero-float': 'hero-float 8s ease-in-out infinite',
      },
      keyframes: {
        'gradient-shift': {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1) rotate(0deg)' },
          '50%': { opacity: '1', transform: 'scale(1.08) rotate(3deg)' },
        },
        'hero-float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
    },
  },
  plugins: [],
};
