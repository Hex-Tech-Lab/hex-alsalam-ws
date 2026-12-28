import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Static export for Cloudflare Pages (0 MiB Worker cap, unlimited free bandwidth,
// zero impact on ExpanPress Vercel account).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  transpilePackages: ["@hex-alsalam/domain"],
  images: {
    unoptimized: true,
  },
};

export default withNextIntl(nextConfig);
