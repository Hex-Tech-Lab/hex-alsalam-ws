import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Hosting adapter (Cloudflare Pages static export vs Cloudflare Workers OpenNext)
// intentionally deferred until founder confirms hosting decision.
const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.alsalamhospital.org",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
