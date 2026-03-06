/** @type {import('next').NextConfig} */
const nextConfig = {
  // 仅用作 API 服务，禁用不必要的功能
  output: 'standalone',
  
  // 启用 instrumentation（用于初始化管理员账户）
  experimental: {
    instrumentationHook: true,
  },
  
  // 允许跨域请求（开发环境）
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Credentials', value: 'true' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,DELETE,PATCH,POST,PUT,OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization' },
        ],
      },
    ];
  },
};

export default nextConfig;
