/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000', 'agentic-034ac349.vercel.app']
    }
  },
  output: 'standalone'
};

export default nextConfig;
