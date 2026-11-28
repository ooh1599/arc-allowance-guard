/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '"Noto Sans Thai"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Menlo', 'monospace'],
      },
      colors: {
        // Friendly Guardian palette
        navy: '#102D46',
        teal: { DEFAULT: '#007F73', dark: '#00665C' },
        mint: '#E5F7F0',
        canvas: '#F7F9FC',
        body: '#526477',
        line: '#DCE4EC',
        amber: { DEFAULT: '#A15C00', soft: '#FFF3DC' },
        danger: { DEFAULT: '#C9364F', soft: '#FDECEF' },
        // Aliases used by older components
        ink: '#102D46',
        'ink-2': '#2F4358',
        muted: '#526477',
        subtle: '#5F7083',
        surface: '#FFFFFF',
        'surface-strong': '#FFFFFF',
        'surface-muted': '#EEF3F8',
        accent: '#007F73',
        'accent-hover': '#00665C',
        success: '#007F73',
        warn: '#A15C00',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,45,70,0.04), 0 8px 24px rgba(16,45,70,0.06)',
        pop: '0 12px 40px rgba(16,45,70,0.18)',
      },
    },
  },
  plugins: [],
}
