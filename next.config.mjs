/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Landing page lives in public/welcome/index.html
  async rewrites() {
    return [
      { source: "/welcome", destination: "/welcome/index.html" },
      { source: "/welcome/", destination: "/welcome/index.html" },
      // Footer pages
      { source: "/privacy", destination: "/welcome/privacy.html" },
      { source: "/help", destination: "/welcome/help.html" },
      { source: "/mission", destination: "/welcome/mission.html" },
      { source: "/contact", destination: "/welcome/contact.html" },
    ];
  },
};
export default nextConfig;
