import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Leaflet and html5-qrcode use browser-only APIs (window, navigator).
  // Marking them as server-external prevents SSR/build errors on Vercel.
  serverExternalPackages: ["leaflet", "html5-qrcode"],

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "wdbqiopehcciwuuyefgf.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  experimental: {
    turbopack: {
      root: '.',
    },
  },
};

export default nextConfig;
