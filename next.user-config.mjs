// Self-contained Next.js config.
//
// We previously split this into next.config.mjs + next.user-config.mjs, but
// `next.user-config.*` is matched by a global gitignore rule, so the user
// file never made it into Vercel's clean clone and the build failed with:
//   Cannot find module '/vercel/path0/next.user-config.mjs'
// To keep CI green, the config is fully inlined here.

import { fileURLToPath } from 'url'
import path from 'path'

const __turbopack_root = path.dirname(fileURLToPath(import.meta.url))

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
  logging: {
    fetches: { fullUrl: true, hmrRefreshes: true },
    browserToTerminal: true,
  },
  turbopack: {
    root: __turbopack_root,
  },
  experimental: {
    transitionIndicator: true,
    turbopackFileSystemCacheForDev:
      process.env.TURBOPACK_PERSISTENT_CACHE !== 'false' &&
      process.env.TURBOPACK_PERSISTENT_CACHE !== '0',
    serverActions: {
      allowedOrigins: ['*.vusercontent.net'],
    },
  },
  allowedDevOrigins: ['*.vusercontent.net', '*.dev-vm.vusercontent.net'],
}

export default nextConfig
