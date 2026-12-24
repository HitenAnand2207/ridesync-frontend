import type { NextConfig } from 'next';

if (process.env.NETLIFY && !process.env.API_URL) {
  throw new Error('Set API_URL to the address of the RideSync API, for example https://ridesync-api.onrender.com');
}
const apiUrl = (process.env.API_URL || 'http://localhost:5000').replace(/\/+$/, '');

const config: NextConfig = {
  poweredByHeader: false,
  // The browser only ever talks to this site, so the session cookie is first-party.
  rewrites: async () => [{ source: '/api/:path*', destination: `${apiUrl}/api/:path*` }],
  redirects: async () => [
    { source: '/groups/search', destination: '/board', permanent: false },
    { source: '/groups/my', destination: '/trips', permanent: false },
    { source: '/memberships', destination: '/trips', permanent: false },
  ],
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    },
  ],
};

export default config;
