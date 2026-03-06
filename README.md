# 🏠 租房信息发布与查询平台

面向大学生租房场景的 Web 平台，采用用户投稿 + 管理员审核的模式。

## 📋 功能特性

### 普通用户
- ✅ 注册 / 登录
- ✅ 发布租房信息
- ✅ 查看自己发布的房源及审核状态
- ✅ 浏览已审核通过的房源

### 管理员
- ✅ 查看所有待审核房源
- ✅ 审核房源（通过 / 驳回）
- ✅ 修改或删除违规房源

## 🛠 技术栈

| 模块 | 技术 |
|------|------|
| 全栈框架 | Next.js 14 (App Router) |
| 前端 UI | React + Tailwind CSS + Lucide React |
| 数据库 | MongoDB |
| ORM | Prisma |
| 鉴权 | JWT + Cookie / LocalStorage |
| 提示工具 | React Hot Toast |
| 部署 | Docker + Docker Compose |

## 🚀 快速开始

### 使用 Docker Compose（推荐）

```bash
# 克隆项目
git clone <repository-url>
cd zufang

# 一键启动所有服务
docker compose up -d

# 查看日志
docker compose logs -f
```

启动后访问：
- 🌐 平台首页：http://localhost:3000
- 👨‍💼 管理后台：http://localhost:3000/admin

### 默认管理员账户

系统启动后会自动创建默认管理员账户：

| 项目 | 值 |
|------|------|
| 邮箱 | `admin@example.com` |
| 密码 | `admin123` |

> ⚠️ 生产环境请务必修改默认密码！

### 本地开发

#### 1. 启动 MongoDB

```bash
# 使用 Docker 启动 MongoDB
docker run -d --name mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=zufang123456 \
  mongo:7.0
```

#### 2. 启动应用

```bash
# 安装依赖
npm install

# 创建 .env 文件
cp .env.example .env

# 生成 Prisma Client
npm run prisma:generate

# 同步数据库
npm run prisma:push

# 启动开发服务器
npm run dev
```

## 📁 项目结构

```
zufang/
├── docker-compose.yml      # Docker Compose 配置
├── mongo-init.js           # MongoDB 初始化脚本
├── README.md
├── app/                    # Next.js App Router
│   ├── api/                # API 路由
│   ├── auth/               # 认证页面
│   ├── listings/           # 房源详情
│   ├── my-listings/        # 我的发布
│   ├── admin/              # 管理后台
│   ├── layout.tsx          # 全局布局
│   └── page.tsx            # 首页
├── components/             # React 组件
├── contexts/               # React Context (Auth)
├── lib/                    # 工具函数与服务层
├── prisma/                 # 数据库模型
├── public/                 # 静态资源
├── Dockerfile              # Docker 构建文件
└── tailwind.config.ts      # Tailwind 配置
```

## 📊 数据模型

### User（用户）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| email | String | 邮箱（唯一） |
| password | String | 密码（bcrypt 加密） |
| nickname | String | 昵称 |
| role | Enum | 角色（USER / ADMIN） |
| createdAt | DateTime | 创建时间 |
| updatedAt | DateTime | 更新时间 |

### Listing（房源）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 主键 |
| title | String | 标题 |
| rent | Int | 月租金 |
| address | String | 地址 |
| rentType | Enum | 租房类型（WHOLE / SHARED） |
| area | Float? | 面积（可选） |
| floor | String? | 楼层（可选） |
| tags | String[] | 标签 |
| description | String? | 描述 |
| images | String[] | 图片 URL |
| status | Enum | 状态（PENDING / APPROVED / REJECTED） |
| rejectReason | String? | 驳回原因 |
| authorId | String | 发布者 ID |
| createdAt | DateTime | 创建时间 |
| updatedAt | DateTime | 更新时间 |

## 🔌 API 接口

### 认证

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | /api/auth/register | 用户注册 | 公开 |
| POST | /api/auth/login | 用户登录 | 公开 |
| GET | /api/auth/me | 获取当前用户 | 需登录 |

### 房源

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /api/listings | 获取房源列表（已审核） | 公开 |
| GET | /api/listings/:id | 获取房源详情 | 公开/部分 |
| POST | /api/listings | 发布房源 | 需登录 |
| PUT | /api/listings/:id | 更新房源 | 作者 |
| DELETE | /api/listings/:id | 删除房源 | 作者/管理员 |
| GET | /api/listings/my | 获取我的房源 | 需登录 |

### 管理员

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | /api/admin/listings | 获取房源列表 | 管理员 |
| POST | /api/admin/listings/:id/review | 审核房源 | 管理员 |
| PUT | /api/admin/listings/:id | 修改房源 | 管理员 |
| DELETE | /api/admin/listings/:id | 删除房源 | 管理员 |

## 🔐 管理员账户

### 默认管理员

系统首次启动时会自动创建默认管理员账户：
- **邮箱**：`admin@example.com`
- **密码**：`admin123`

### 手动创建管理员

如需创建其他管理员，可以先注册普通用户，然后通过 MongoDB 修改角色：

```bash
docker exec -it zufang-mongodb mongosh zufang --eval "db.users.updateOne({email:'your-email@example.com'}, {\$set:{role:'ADMIN'}})"
```

## 🔧 环境变量

### 后端 (.env)

```env
DATABASE_URL="mongodb://localhost:27017/zufang?replicaSet=rs0"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
NODE_ENV="development"
```

> 注意：Prisma 需要 MongoDB 以 Replica Set 模式运行，Docker Compose 已自动配置。
> 开发环境 MongoDB 无认证，依赖 Docker 网络隔离。生产环境请启用认证。

### 前端 (.env)

```env
VITE_API_BASE_URL="http://localhost:3001"
```

## 📝 开发说明

### 添加新的 API 端点

1. 在 `backend/app/api/` 下创建对应目录和 `route.ts` 文件
2. 在 `backend/lib/validations.ts` 中添加验证 Schema
3. 使用 `lib/auth.ts` 中的函数进行权限验证

### 添加新的页面

1. 在 `frontend/src/views/` 下创建 Vue 组件
2. 在 `frontend/src/router/index.ts` 中添加路由配置
3. 如需调用 API，在 `frontend/src/api/` 下添加接口函数

## 📄 许可证

MIT License
