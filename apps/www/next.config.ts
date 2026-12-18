import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@helvane/core", "@helvane/ui"],
  // Component pages moved from /qa to /components. Old links keep working.
  async redirects() {
    return [
      { source: "/qa", destination: "/components", permanent: true },
      { source: "/qa/:slug", destination: "/components/:slug", permanent: true },
    ];
  },
};

export default config;
