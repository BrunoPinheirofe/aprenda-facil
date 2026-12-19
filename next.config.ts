import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3", "vitest", "typescript"],
};

export default nextConfig;
