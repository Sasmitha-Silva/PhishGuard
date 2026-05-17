import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg:           '#050810',
          surface:      '#0a0f1e',
          card:         '#0d1526',
          border:       'rgba(0, 212, 255, 0.12)',
          'border-hi':  'rgba(0, 212, 255, 0.35)',
          red:          '#ff2d55',
          'red-dim':    '#7f1a2a',
          'red-glow':   'rgba(255, 45, 85, 0.3)',
          blue:         '#00d4ff',
          'blue-dim':   '#0a4a6e',
          'blue-glow':  'rgba(0, 212, 255, 0.3)',
          purple:       '#b44dff',
          'purple-dim': '#3d1a66',
          green:        '#00ff88',
          'green-dim':  '#004d29',
          amber:        '#ffaa00',
          'amber-dim':  '#664400',
          text:         '#e2e8f0',
          muted:        '#8b9ebb',
          'muted-hi':   '#b0c4de',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace'],
        sans: ['IBM Plex Sans', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow':    'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-red':      'pulse-red 2s ease-in-out infinite',
        'glow-blue':     'pulse-blue 2.5s ease-in-out infinite',
        'ticker':        'ticker-scroll 35s linear infinite',
        'scanline':      'scanline 2s linear infinite',
        'live-pulse':    'live-pulse 1.5s ease-in-out infinite',
      },
      keyframes: {
        'pulse-red': {
          '0%, 100%': { boxShadow: '0 0 8px rgba(255, 45, 85, 0.4)' },
          '50%':      { boxShadow: '0 0 24px rgba(255, 45, 85, 0.8)' },
        },
        'pulse-blue': {
          '0%, 100%': { boxShadow: '0 0 8px rgba(0, 212, 255, 0.3)' },
          '50%':      { boxShadow: '0 0 20px rgba(0, 212, 255, 0.7)' },
        },
        'ticker-scroll': {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'scanline': {
          '0%':   { top: '0%', opacity: '1' },
          '100%': { top: '100%', opacity: '0.3' },
        },
        'live-pulse': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%':      { opacity: '0.4', transform: 'scale(0.8)' },
        },
      }
    }
  },
  plugins: [],
}
export default config
