/** @type {import("next").NextConfig} */
const nextConfig = {
  webpack: (config) => {
    config.watchOptions = {
      ...config.watchOptions,
      ignored: ["**/legacy-starter/**", "**/node_modules/**"],
    };
    return config;
  },
};

module.exports = nextConfig;
