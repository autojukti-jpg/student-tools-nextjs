// GitHub Pages serves this site under /student-tools-nextjs — and plain
// <img> tags plus unoptimized next/image do NOT add basePath themselves.
// So every local image (public/...) goes through this helper.
// When the site moves to a root domain (Hostinger), change the prefix to "".
export const asset = (path: string) => `/student-tools-nextjs${path}`;
