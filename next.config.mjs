/** @type {import('next').NextConfig} */
const nextConfig = {
  // Isolate preview builds from an already-running development server.
  distDir: process.env.NEXT_BUILD_DIR || '.next',
  typedRoutes: true
};

export default nextConfig;
