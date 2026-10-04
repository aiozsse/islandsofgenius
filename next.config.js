/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'nzc5rutqv87laawz.public.blob.vercel-storage.com',
      },
    ],
  },
}

module.exports = nextConfig