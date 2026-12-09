import { catalogues } from "./config/catalogue-downloads.js";

const bundledCatalogueFiles = catalogues
  .filter(({ bundledPdf }) => bundledPdf)
  .map(({ bundledPdf }) => `./${bundledPdf}`);

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbopackPluginRuntimeStrategy: 'workerThreads',
  },
  poweredByHeader: false,
  serverExternalPackages: ["mongoose", "cloudinary"],
  outputFileTracingIncludes: {
    "/downloads": bundledCatalogueFiles,
    "/api/catalogue-download": bundledCatalogueFiles,
  },
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.js",
    deviceSizes: [300, 600, 1200],
    imageSizes: [300, 600],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
