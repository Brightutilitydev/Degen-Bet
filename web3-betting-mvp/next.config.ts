import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    config.externals.push(
      'pino-pretty',
      'lokijs',
      'encoding',
      '@walletconnect/ethereum-provider',
      '@x402/core/client',
      '@x402/svm/exact/client',
      '@coinbase/cdp-sdk'
    );
    return config;
  },
  turbopack: {},
};

export default nextConfig;
