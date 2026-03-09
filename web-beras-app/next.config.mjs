/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate',
          },
        ],
      },
    ];
  },
  async rewrites() {
    const API_URL_PRODUCTION = process.env.API_URL_PRODUCTION;
    const API_URL_DEVELOPMENT = process.env.API_URL_DEVELOPMENT;

    const destination =
      process.env.NODE_ENV === 'production'
        ? `${API_URL_PRODUCTION}/:path*`
        : `${API_URL_DEVELOPMENT}/:path*`;

    return [
      {
        source: '/api/web-beras/:path*',
        destination,
      },
    ];
  },
};

export default nextConfig;
