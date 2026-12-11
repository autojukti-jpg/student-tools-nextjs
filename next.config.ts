import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Static export for GitHub Pages (autojukti-jpg.github.io/student-tools-nextjs/).
     NOTE: this disables server features (no API routes, no SSR). When the site
     later needs API routes (result checkers, CV proxy), deploy on Vercel or
     Hostinger Business instead and remove `output` + `basePath` here. */
  output: "export",
  basePath: "/student-tools-nextjs",
  trailingSlash: true, // emit cgpa-calculator/index.html so GitHub Pages serves /cgpa-calculator/ too
  // Static export has no image-optimizer server, so next/image must serve
  // the files directly (otherwise /_next/image/?url=... 404s on Pages).
  // With unoptimized on, Image still prefixes basePath correctly.
  images: { unoptimized: true },
  // cacheComponents + partialPrefetching are NOT compatible with static export,
  // so they stay off while the site deploys to GitHub Pages.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
