/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@auramind/shared'],
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

module.exports = nextConfig;
