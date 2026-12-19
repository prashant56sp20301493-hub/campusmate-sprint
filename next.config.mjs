/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    unoptimized: true,
  },
  outputFileTracingExcludes: {
    "*": [
      "./campusmate/**",
      "./.dist/**",
      "./.next-e2e/**",
      "./presentation-assets/**",
      "./source-assets/**",
      "./storage/**",
    ],
  },
};

export default nextConfig;
