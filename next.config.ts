import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {
  typedRoutes: false,
  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
