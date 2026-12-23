// Runs at build time on Vercel. The backend address comes from an environment
// variable so it stays out of this repo and out of the bundle.
declare const process: { env: Record<string, string | undefined> };

const { BACKEND_URL } = process.env;
if (!BACKEND_URL) throw new Error('BACKEND_URL is not set');
const backend = new URL(BACKEND_URL).origin;

export const config = {
  rewrites: [
    { source: '/api/(.*)', destination: `${backend}/api/$1` },
    // Page links such as /explore are handled by the app itself.
    { source: '/((?!assets/).*)', destination: '/index.html' },
  ],
  headers: [
    {
      source: '/(.*)',
      headers: [
        {
          key: 'Content-Security-Policy',
          value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
        },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    },
    // Personal data must never be cached.
    { source: '/api/(.*)', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
  ],
};
