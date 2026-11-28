/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    tailwindcss: {},
    // Vendor prefixes for the browsers in package.json "browserslist" (iOS Safari 15+,
    // Samsung Internet, older Android Chrome). Next only adds this itself without a custom config.
    autoprefixer: {},
  },
};

export default config;
