/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Landing page lives in public/welcome/index.html
  async rewrites() {
    return [
      { source: "/welcome", destination: "/welcome/index.html" },
      { source: "/welcome/", destination: "/welcome/index.html" },
    ];
  },
};
export default nextConfig;
