/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  experimental: { appDir: true },
<<<<<<< HEAD
};
=======
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
}
>>>>>>> cd821db (add catalogue search and filter features along with infinite scroll and pagination modes, fix images not showing for each game (AI Assisted))
