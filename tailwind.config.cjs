const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        fidelity: '#003366',
        brand: v('brand'),
        page: v('page'),
        surface: v('surface'),
        subtle: v('subtle'),
        'subtle-strong': v('subtle-strong'),
        ink: v('ink'),
        muted: v('muted'),
        line: v('line'),
      },
    },
  },
  plugins: [],
}
