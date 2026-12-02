// PostCSS runs over our CSS at build time. The Tailwind plugin turns
// Tailwind classes (like "text-sm") into real CSS.
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
