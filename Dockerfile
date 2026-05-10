# ==================== Stage 1: 依赖安装 ====================
FROM node:20-alpine AS deps
WORKDIR /app

# 使用淘宝镜像加速
RUN npm config set registry https://registry.npmmirror.com

# 复制依赖配置文件
COPY package.json ./
COPY prisma ./prisma/

# 安装依赖
RUN npm install

# ==================== Stage 2: 构建 ====================
FROM node:20-alpine AS builder
WORKDIR /app

# 安装 OpenSSL (Prisma 必需)
RUN apk add --no-cache openssl

# 复制依赖
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# 确保 public 目录存在
RUN mkdir -p public

# 生成 Prisma Client
RUN npx prisma generate

# 构建应用
RUN npm run build

# ==================== Stage 3: 生产运行 ====================
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# 安装 OpenSSL 兼容库
RUN apk add --no-cache openssl

# 创建非 root 用户
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# 复制必要文件
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# 设置权限
RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
