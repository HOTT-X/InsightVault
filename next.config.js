/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 开发模式性能优化
  compiler: {
    // 启用 SWC minify 以提升编译速度
    removeConsole: process.env.NODE_ENV === 'production',
  },
  // 实验性功能以提升性能
  experimental: {
    optimizePackageImports: ['react-markdown'],
  },
}

module.exports = nextConfig

