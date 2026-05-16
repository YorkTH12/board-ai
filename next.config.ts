import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
    return [
      {
        source: '/tb-api/:path*', // เมื่อหน้าเว็บยิงมาที่ /tb-api/...
        destination: 'http://IP_ของ_THINGSBOARD:PORT/api/:path*', // ให้ Next.js ส่งต่อไปที่ ThingsBoard ของจริง
      },
    ]
  },
};

export default nextConfig;
