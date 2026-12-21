/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/minutes",
        destination: "/",
        permanent: false,
      },
      {
        source: "/minutes/:path*",
        destination: "/",
        permanent: false,
      },
      {
        source: "/admin/meetings",
        destination: "/admin/dashboard",
        permanent: false,
      },
      {
        source: "/admin/meetings/:path*",
        destination: "/admin/dashboard",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
