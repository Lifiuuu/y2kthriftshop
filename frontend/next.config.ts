import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Laravel root also has package-lock.json (Vite); pin Turbopack to this app.
  turbopack: {
    root: path.resolve(__dirname),
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "wdbqiopehcciwuuyefgf.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
