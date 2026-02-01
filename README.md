# 知阁 (ZhiGe) 项目运行指南

## 📁 项目简介

知阁 (ZhiGe) 是一个集个人/组织数字文件管理、有偿知识分享、垂直兴趣讨论于一体的综合性知识平台。

## 🛠️ 技术栈

- **前端**: Next.js 15 + React 19 + Tailwind CSS 4 + TypeScript
- **后端**: Next.js API Routes + Prisma ORM + PostgreSQL
- **认证**: JWT + bcrypt + Cookie-based 认证
- **权限**: RBAC 权限模型
- **存储**: AWS S3 (对象存储)

## 🚀 快速开始

### 步骤 1: 安装 Node.js

1. **下载 Node.js**: 访问 [https://nodejs.org/](https://nodejs.org/) 下载并安装最新版本的 Node.js
2. **验证安装**: 打开命令提示符或终端，运行以下命令检查是否安装成功
   ```bash
   node -v
   npm -v
   ```

### 步骤 2: 克隆项目

将项目文件复制到有 Node.js 环境的机器上。

### 步骤 3: 安装依赖

```bash
cd zhige-web
npm install
```

### 步骤 4: 配置数据库

1. **设置环境变量**: 确保 `.env` 文件中包含正确的数据库连接字符串
   ```env
   DATABASE_URL=postgresql://postgres:password@localhost:5432/zhige
   ```

2. **数据库迁移**: 运行以下命令创建数据库表结构
   ```bash
   npx prisma migrate dev --name init
   ```

3. **初始化种子数据**: 运行以下命令创建默认角色、权限和超级管理员账号
   ```bash
   npx prisma db seed
   ```

### 步骤 5: 启动开发服务器

```bash
npm run dev
```

### 步骤 6: 访问系统

- **首页**: http://localhost:3000
- **登录页**: http://localhost:3000/login
- **注册页**: http://localhost:3000/register
- **个人资料页**: http://localhost:3000/profile

## 🔑 超级管理员账号

种子脚本会自动创建超级管理员账号：
- **邮箱**: admin@example.com
- **密码**: admin123

## 📁 项目结构

```
zhige-web/
├── src/
│   ├── app/
│   │   ├── api/auth/          # 认证 API 端点
│   │   ├── login/             # 登录页面
│   │   ├── register/          # 注册页面
│   │   ├── profile/           # 个人资料页面
│   │   ├── globals.css        # 全局样式
│   │   ├── layout.tsx         # 根布局
│   │   └── page.tsx            # 首页
│   ├── components/auth/       # 认证组件
│   └── lib/                   # 工具库
├── prisma/                    # Prisma 配置
├── .env                       # 环境变量
├── package.json               # 项目配置
└── README.md                  # 项目文档
```

## 🎯 核心功能

- **用户认证**: 注册、登录、退出、个人资料管理
- **文件管理**: 上传、下载、管理、分类
- **社区互动**: 帖子、评论、点赞、关注
- **知识变现**: 付费文件、收益管理
- **权限管理**: RBAC 权限模型、角色管理
- **管理后台**: 用户管理、内容管理、系统设置

## 🔧 开发命令

- **启动开发服务器**: `npm run dev`
- **构建生产版本**: `npm run build`
- **启动生产服务器**: `npm run start`
- **代码检查**: `npm run lint`

## 🐛 常见问题

### 问题: 页面返回 404 错误
**解决方案**: 确保 Node.js 已安装，依赖已安装，且开发服务器正在运行。

### 问题: 数据库连接失败
**解决方案**: 确保 PostgreSQL 已启动，且 `.env` 文件中的数据库连接字符串正确。

### 问题: 种子数据初始化失败
**解决方案**: 确保数据库连接正常，且用户有创建表和插入数据的权限。

## 📞 技术支持

如有任何问题，请联系技术支持：
- **邮箱**: support@example.com
- **项目地址**: https://github.com/your-repo/zhige

---

**版本**: v1.0.0
**最后更新**: 2026-02-01
**维护人员**: 开发团队
