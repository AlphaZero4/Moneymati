import type { NextConfig } from "next";

// GitHub Pages serves the site under /<repo>. Set NEXT_PUBLIC_BASE_PATH="" for a custom domain.
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "/Moneymati").replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },

  // Inherited from the original project; see Documentation/README.md (known issues).
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },

  webpack: (config) => {
    // pdfjs-dist optionally requires the native "canvas" package; it is not needed in the browser.
    config.resolve.alias = { ...config.resolve.alias, canvas: false };
    return config;
  },
};

export default nextConfig;
