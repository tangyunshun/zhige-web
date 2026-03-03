/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      // 🚀 关键：将限制从默认的 1mb 提升到 10mb
      bodySizeLimit: "10mb",
    },
  },
  // 防止远程图片加载报错（顺便加上）
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "api.dicebear.com" },
      { protocol: "https", hostname: "cdn.jsdelivr.net" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
  },
};

export default nextConfig;
