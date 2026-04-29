// Inlined config — do not import from `./next.user-config.mjs`,
// which is matched by a global gitignore rule and therefore not
// present on Vercel's clean clone (caused `npm run build` to fail).

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: '.next',
  devIndicators: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    serverActions: {
      allowedOrigins: ['*.vusercontent.net'],
    },
  },
  allowedDevOrigins: ['*.vusercontent.net', '*.dev-vm.vusercontent.net'],
}

export default nextConfig
