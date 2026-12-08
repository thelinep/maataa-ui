/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: process.cwd() + "/../..",
  reactStrictMode: true,
  transpilePackages: ["@maataa/shell", "@maataa/ui"],
};
export default nextConfig;
