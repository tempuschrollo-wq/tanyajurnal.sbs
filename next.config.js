/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable React strict mode for better development experience
  reactStrictMode: true,

  // Configure image domains for external images
  images: {
    domains: [
      // TODO: Add domains for paper thumbnails, user avatars, etc.
      // Example: 'arxiv.org', 'scholar.google.com'
    ],
  },

  // Experimental features
  experimental: {
    // Enable Server Actions
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },

  // Environment variables that should be available on the client side
  // Note: These will be embedded in the client bundle
  env: {
    // TODO: Add public environment variables if needed
  },
};

module.exports = nextConfig;

// Made with Bob
