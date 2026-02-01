# 知阁 (ZhiGe) 系统功能需求文档

## 目录
1. [系统概述](#系统概述)
2. [技术架构](#技术架构)
3. [核心功能模块](#核心功能模块)
4. [数据库设计](#数据库设计)
5. [界面设计](#界面设计)
6. [业务逻辑](#业务逻辑)
7. [服务器运维](#服务器运维)
8. [系统迁移指南](#系统迁移指南)

---

## 1. 系统概述

### 1.1 系统定位
知阁 (ZhiGe) 是一个集个人/组织数字文件管理、有偿知识分享、垂直兴趣讨论于一体的综合性知识平台。

### 1.2 核心价值
- **文件管理**: 支持多种格式文件的上传、下载、在线预览
- **知识变现**: 创作者可以通过出售文件、发布内容获得收益
- **社区互动**: 用户可以发布帖子、评论、点赞、关注等
- **权限管理**: 完善的 RBAC 权限系统，支持精细化权限控制

### 1.3 用户角色
- **普通用户**: 浏览、下载、购买内容、参与社区互动
- **创作者**: 上传文件、发布内容、获得收益
- **版主**: 管理版块内容、审核帖子
- **管理员**: 系统管理、用户管理、内容审核
- **超级管理员**: 拥有所有权限

---

## 2. 技术架构

### 2.1 技术栈

#### 前端
- **框架**: Next.js 16 (App Router)
- **UI 库**: React 19
- **组件库**: Radix UI + shadcn/ui
- **样式**: Tailwind CSS 4
- **状态管理**: React Hooks + Context API
- **语言**: TypeScript 5

#### 后端
- **框架**: Next.js API Routes
- **数据库**: PostgreSQL
- **ORM**: Drizzle ORM
- **SDK**: coze-coding-dev-sdk (包含数据库、对象存储等)

#### 第三方服务
- **对象存储**: AWS S3 (通过 coze-coding-dev-sdk)
- **大语言模型**: 豆包 (通过 integration-doubao-seed)
- **生图大模型**: 豆包 (通过 integration-doubao-seedream)
- **语音模型**: 豆包 (通过 integration-doubao-voice)
- **支付**: 支付宝、微信支付
- **邮件**: Nodemailer

### 2.2 系统架构图
```
┌─────────────────────────────────────────────────┐
│                   用户端                          │
│  (Next.js App Router + React 19 + Tailwind)     │
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────┐
│              API Routes 层                       │
│        (Next.js API + TypeScript)                │
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────┐
│              业务逻辑层                          │
│  (PermissionManager, NotificationManager, etc)   │
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────┐
│              数据访问层                          │
│              (Drizzle ORM)                       │
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────┐
│              PostgreSQL 数据库                   │
│              (80+ 张表)                          │
└─────────────────────────────────────────────────┘
```

---

## 3. 核心功能模块

### 3.1 用户系统

#### 3.1.1 用户注册/登录
- **注册方式**: 邮箱注册
- **登录方式**: 邮箱 + 密码
- **密码重置**: 邮箱验证 + 重置密码
- **会话管理**: Cookie-based 认证

#### 3.1.2 用户资料
- 基本信息: 用户名、邮箱、头像、个人简介
- 绑定手机: 手机号验证
- 修改密码: 原密码验证 + 新密码设置

#### 3.1.3 用户统计
- 文件数量: 上传文件总数
- 帖子数量: 发布帖子总数
- 关注数: 关注的用户数量
- 粉丝数: 关注我的用户数量
- 收入统计: 创作者收益

### 3.2 文件管理系统

#### 3.2.1 文件上传
- **支持格式**: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT, 图片, 视频等
- **文件大小**: 单文件最大 100MB (可配置)
- **存储方式**: 对象存储 (AWS S3)
- **上传流程**: 文件检查 → 敏感词检测 → 上传 → 生成签名URL

#### 3.2.2 文件管理
- **我的文件**: 查看自己上传的所有文件
- **文件编辑**: 修改标题、描述、分类、价格
- **文件删除**: 删除文件 (需确认)
- **文件统计**: 下载量、收入等统计

#### 3.2.3 文件下载
- **免费文件**: 直接下载
- **付费文件**: 购买后下载
- **下载记录**: 记录所有下载行为
- **下载限制**: 每日下载次数限制 (可选)

#### 3.2.4 文件分类
- **分类管理**: 一级分类、二级分类
- **文件类型**: 文档、图片、视频、音频等
- **分类筛选**: 按分类浏览文件

### 3.3 社区系统

#### 3.3.1 帖子管理
- **发布帖子**: 富文本编辑器,支持图片上传
- **帖子编辑**: 修改帖子内容
- **帖子删除**: 删除自己的帖子
- **帖子列表**: 按时间、热度排序

#### 3.3.2 评论系统
- **发表评论**: 对帖子进行评论
- **回复评论**: 支持评论嵌套
- **评论点赞**: 点赞评论
- **评论举报**: 举报不当评论

#### 3.3.3 社交互动
- **点赞**: 点赞帖子
- **收藏**: 收藏文件、帖子
- **关注**: 关注其他用户
- **私信**: 发送私信

### 3.4 版块系统

#### 3.4.1 版块管理
- **创建版块**: 创建兴趣版块
- **版块设置**: 版块名称、图标、简介
- **版块成员**: 版块成员管理
- **版块内容**: 版块内的帖子

#### 3.4.2 版块类型
- **公开版块**: 所有人可见
- **私密版块**: 仅成员可见
- **版主审核**: 需要版主审核才能加入

### 3.5 支付系统

#### 3.5.1 充值
- **充值方式**: 支付宝、微信支付
- **充值记录**: 查看充值历史
- **充值金额**: 自定义金额

#### 3.5.2 购买
- **购买文件**: 使用余额购买付费文件
- **购买记录**: 查看购买历史
- **订单管理**: 查看订单状态

#### 3.5.3 提现
- **提现申请**: 申请提现到支付宝/微信
- **提现审核**: 管理员审核
- **提现记录**: 查看提现历史

#### 3.5.4 收益
- **收益统计**: 查看创作者收益
- **收益明细**: 每笔收益记录
- **收益提现**: 将收益提现到账户

### 3.6 权限管理系统

#### 3.6.1 RBAC 权限模型
- **角色**: super_admin, admin, moderator, publisher, auditor, user
- **权限**: 100+ 个权限点
- **角色继承**: 支持角色层级继承

#### 3.6.2 权限管理
- **角色管理**: 创建、编辑、删除角色
- **权限分配**: 为角色分配权限
- **权限模板**: 预设权限模板
- **权限申请**: 用户申请权限

#### 3.6.3 权限类型
- **用户管理**: user:read, user:create, user:update, user:delete
- **角色管理**: role:read, role:create, role:update, role:delete
- **文件管理**: file:read, file:create, file:update, file:delete
- **帖子管理**: post:read, post:create, post:update, post:delete
- **评论管理**: comment:read, comment:create, comment:update, comment:delete
- 等等...

### 3.7 审核系统

#### 3.7.1 内容审核
- **文件审核**: 上传文件需要审核
- **帖子审核**: 发布帖子需要审核
- **评论审核**: 评论需要审核
- **敏感词检测**: 自动检测敏感词

#### 3.7.2 举报系统
- **帖子举报**: 举报不当帖子
- **评论举报**: 举报不当评论
- **用户举报**: 举报违规用户
- **处理流程**: 举报 → 审核 → 处理

#### 3.7.3 审核流程
- **审核队列**: 待审核内容列表
- **审核记录**: 审核历史记录
- **审核员管理**: 分配审核员

### 3.8 通知系统

#### 3.8.1 通知类型
- **系统通知**: 系统公告
- **用户通知**: 用户互动通知
- **审核通知**: 审核结果通知
- **私信通知**: 收到私信通知

#### 3.8.2 通知管理
- **通知列表**: 查看所有通知
- **已读/未读**: 标记已读/未读
- **通知设置**: 通知偏好设置

### 3.9 排行榜系统

#### 3.9.1 排行榜类型
- **作者排行榜**: 按收入排名
- **文件排行榜**: 按下载量排名
- **帖子排行榜**: 按热度排名
- **用户排行榜**: 按积分排名

#### 3.9.2 排行榜设置
- **更新频率**: 每日/每周/每月更新
- **榜单数量**: Top 10/50/100

### 3.10 帮助文档系统

#### 3.10.1 文档管理
- **文档分类**: 帮助文档分类
- **文档编辑**: 富文本编辑器
- **文档发布**: 发布帮助文档

#### 3.10.2 FAQ 系统
- **FAQ 管理**: 添加、编辑、删除 FAQ
- **FAQ 分类**: 分类管理

### 3.11 系统管理

#### 3.11.1 系统设置
- **基础设置**: 站点名称、描述、Logo
- **功能设置**: 开关系统功能
- **安全设置**: 密码策略、登录限制

#### 3.11.2 菜单管理
- **菜单配置**: 配置导航菜单
- **菜单权限**: 菜单访问权限

#### 3.11.3 日志管理
- **操作日志**: 用户操作记录
- **审核日志**: 审核操作记录
- **权限日志**: 权限变更记录

#### 3.11.4 统计分析
- **用户统计**: 用户增长、活跃用户
- **内容统计**: 文件、帖子、评论数量
- **收入统计**: 平台收入、创作者收益

---

## 4. 数据库设计

### 4.1 核心表结构 (80+ 张表)

#### 用户相关
```sql
-- 用户表
users (id, username, email, password_hash, avatar, bio, created_at, updated_at)

-- 用户角色关联表
user_roles (id, user_id, role_id, created_at)

-- 角色表
roles (id, name, code, description, parent_role_id, created_at, updated_at)

-- 角色权限关联表
role_permissions (id, role_id, permission_name, created_at)

-- 权限表
permissions (id, name, display_name, category, description, created_at, updated_at)

-- 权限审计日志
permission_audit_logs (id, operator_id, operator_name, action, target_type, target_id, target_name, details, created_at)
```

#### 内容相关
```sql
-- 文件表
files (id, title, description, file_url, file_type, file_size, price, uploader_id, category_id, status, created_at, updated_at)

-- 帖子表
posts (id, title, content, author_id, section_id, status, created_at, updated_at)

-- 评论表
comments (id, content, author_id, post_id, parent_id, status, created_at, updated_at)

-- 版块表
sections (id, name, icon, description, creator_id, type, created_at, updated_at)

-- 版块成员表
section_members (id, section_id, user_id, role, created_at)
```

#### 支付相关
```sql
-- 充值记录
recharge_records (id, user_id, amount, method, status, created_at)

-- 订单表
orders (id, user_id, type, target_id, amount, status, created_at, updated_at)

-- 提现申请
withdraw_requests (id, user_id, amount, account_type, account_info, status, created_at, updated_at)

-- 创作者收益
author_earnings (id, user_id, file_id, amount, type, created_at)
```

#### 互动相关
```sql
-- 点赞表
likes (id, user_id, target_id, target_type, created_at)

-- 收藏表
favorites (id, user_id, target_id, target_type, created_at)

-- 关注表
user_follows (id, follower_id, following_id, created_at)

-- 私信表
private_messages (id, sender_id, receiver_id, content, is_read, created_at)
```

#### 审核相关
```sql
-- 举报表
reports (id, reporter_id, target_id, target_type, reason, status, created_at, updated_at)

-- 投诉表
complaints (id, complainant_id, target_id, target_type, reason, status, created_at, updated_at)

-- 敏感词表
sensitive_words (id, word, level, created_at)
```

#### 系统相关
```sql
-- 系统设置
system_settings (id, key, value, description, updated_at)

-- 操作日志
admin_logs (id, user_id, action, target, details, created_at)

-- 通知表
notifications (id, user_id, type, title, content, is_read, created_at)
```

### 4.2 数据库初始化

```sql
-- 初始化超级管理员
INSERT INTO users (id, username, email, password_hash) 
VALUES ('admin-uuid', 'admin', 'admin@example.com', 'hashed_password');

-- 初始化角色
INSERT INTO roles (code, name) VALUES 
('super_admin', '超级管理员'),
('admin', '管理员'),
('moderator', '版主'),
('user', '普通用户');

-- 初始化权限
INSERT INTO permissions (name, display_name, category) VALUES
('user:read', '查看用户', '用户管理'),
('file:read', '查看文件', '文件管理'),
...
```

---

## 5. 界面设计

### 5.1 设计规范

#### 5.1.1 色彩系统
```css
/* 主色调 */
--primary: #4f46e5; /* Indigo-600 */
--secondary: #64748b; /* Slate-500 */

/* 功能色 */
--success: #22c55e; /* Green-500 */
--warning: #f59e0b; /* Amber-500 */
--error: #ef4444; /* Red-500 */
--info: #3b82f6; /* Blue-500 */

/* 中性色 */
--gray-50: #f9fafb;
--gray-100: #f3f4f6;
--gray-200: #e5e7eb;
--gray-500: #6b7280;
--gray-900: #111827;
```

#### 5.1.2 字体系统
```css
--font-sans: Geist Sans, -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: Geist Mono, monospace;

/* 字号 */
--text-xs: 0.75rem;   /* 12px */
--text-sm: 0.875rem;  /* 14px */
--text-base: 1rem;    /* 16px */
--text-lg: 1.125rem;  /* 18px */
--text-xl: 1.25rem;   /* 20px */
```

#### 5.1.3 间距系统
```css
--spacing-1: 0.25rem;  /* 4px */
--spacing-2: 0.5rem;   /* 8px */
--spacing-3: 0.75rem;  /* 12px */
--spacing-4: 1rem;     /* 16px */
--spacing-6: 1.5rem;   /* 24px */
--spacing-8: 2rem;     /* 32px */
```

#### 5.1.4 圆角系统
```css
--rounded-sm: 0.125rem;   /* 2px */
--rounded: 0.25rem;       /* 4px */
--rounded-md: 0.375rem;   /* 6px */
--rounded-lg: 0.5rem;     /* 8px */
--rounded-xl: 0.75rem;    /* 12px */
--rounded-2xl: 1rem;      /* 16px */
```

### 5.2 主要页面设计

#### 5.2.1 首页
- **导航栏**: Logo、搜索框、用户菜单
- **Hero 区域**: 系统介绍、CTA 按钮
- **特色功能**: 3-4 个核心功能介绍
- **热门内容**: 热门文件、热门帖子
- **Footer**: 联系方式、版权信息

#### 5.2.2 用户中心
```
左侧导航:
├── 个人资料
├── 我的文件
├── 我的帖子
├── 我的收益
├── 我的版块
├── 消息中心
└── 设置

主内容区:
- 个人资料卡片
- 统计数据概览
- 功能操作区
```

#### 5.2.3 管理后台
```
顶部导航:
├── 仪表盘
├── 用户管理
├── 内容管理
├── 版块管理
├── 权限管理
├── 审核管理
├── 财务管理
├── 系统设置
└── 日志管理

侧边栏:
- 子菜单导航
- 快捷操作

主内容区:
- 数据表格
- 操作按钮
- 筛选条件
- 分页控件
```

### 5.3 组件设计

#### 5.3.1 按钮组件
```tsx
// 主按钮
<Button className="bg-indigo-600 hover:bg-indigo-700">
  主要操作
</Button>

// 次要按钮
<Button variant="outline" className="border-indigo-200 text-indigo-600">
  次要操作
</Button>

// 危险按钮
<Button className="bg-red-600 hover:bg-red-700">
  危险操作
</Button>
```

#### 5.3.2 表格组件
```tsx
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>列名</TableHead>
      <TableHead>列名</TableHead>
      <TableHead>操作</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>数据</TableCell>
      <TableCell>数据</TableCell>
      <TableCell>
        <Button size="sm">编辑</Button>
        <Button size="sm" variant="destructive">删除</Button>
      </TableCell>
    </TableRow>
  </TableBody>
</Table>
```

#### 5.3.3 对话框组件
```tsx
<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>对话框标题</DialogTitle>
      <DialogDescription>对话框描述</DialogDescription>
    </DialogHeader>
    {/* 对话框内容 */}
    <DialogFooter>
      <Button variant="outline" onClick={setOpen}>取消</Button>
      <Button>确定</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

---

## 6. 业务逻辑

### 6.1 用户注册流程
```
1. 用户输入邮箱、密码
2. 前端验证邮箱格式、密码强度
3. 检查邮箱是否已注册
4. 密码加密 (bcrypt)
5. 创建用户记录
6. 创建用户角色关联 (默认 user 角色)
7. 发送欢迎邮件
8. 返回注册成功
```

### 6.2 文件上传流程
```
1. 用户选择文件
2. 前端验证文件类型、大小
3. 检查敏感词 (标题、描述)
4. 生成签名URL
5. 上传到对象存储
6. 创建文件记录
7. 触发审核流程 (如需要)
8. 返回上传成功
```

### 6.3 文件购买流程
```
1. 用户点击购买
2. 检查用户余额
3. 检查是否已购买
4. 创建订单记录
5. 扣除用户余额
6. 增加创作者收益
7. 更新文件销售量
8. 生成下载链接
9. 返回购买成功
```

### 6.4 权限检查流程
```
1. 用户发起请求
2. 中间件获取用户信息
3. 检查用户角色
4. 查询角色权限
5. 检查是否拥有所需权限
6. 权限通过 → 执行业务逻辑
7. 权限拒绝 → 返回 403 错误
```

### 6.5 审核流程
```
1. 用户提交内容 (文件/帖子)
2. 系统自动敏感词检测
3. 检测通过 → 进入待审核队列
4. 检测失败 → 直接拒绝
5. 审核员审核内容
6. 通过 → 内容发布
7. 拒绝 → 通知用户原因
```

---

## 7. 服务器运维

### 7.1 环境要求

#### 7.1.1 开发环境
```bash
# Node.js
Node.js 24.x
pnpm 9.x

# 数据库
PostgreSQL 14+

# 对象存储
AWS S3 兼容存储
```

#### 7.1.2 生产环境
```bash
# 服务器配置
CPU: 4核+
内存: 8GB+
硬盘: 100GB+ SSD

# 软件
Node.js 24.x
PostgreSQL 14+
Nginx (反向代理)
PM2 (进程管理)
```

### 7.2 部署流程

#### 7.2.1 开发环境启动
```bash
# 1. 安装依赖
pnpm install

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env 文件

# 3. 初始化数据库
pnpm run setup:admin

# 4. 启动开发服务器
pnpm run dev
# 访问: http://localhost:5000
```

#### 7.2.2 生产环境部署
```bash
# 1. 克隆代码
git clone <repository-url>
cd project

# 2. 安装依赖
pnpm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，配置生产环境变量

# 4. 构建项目
pnpm run build

# 5. 初始化数据库
pnpm run setup:admin

# 6. 使用 PM2 启动
pm2 start npm --name "zhige" -- start

# 7. 配置 Nginx 反向代理
# 编辑 /etc/nginx/sites-available/zhige

# 8. 重启 Nginx
sudo systemctl restart nginx
```

### 7.3 环境变量配置

```bash
# .env 文件示例

# 数据库
DATABASE_URL=postgresql://user:password@localhost:5432/zhige

# 对象存储
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name

# 邮件服务
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-password

# 支付配置
ALIPAY_APP_ID=your-app-id
ALIPAY_PRIVATE_KEY=your-private-key
WECHAT_PAY_MCH_ID=your-mch-id
WECHAT_PAY_KEY=your-key

# 大语言模型 (扣子集成)
DOUBAO_API_KEY=your-api-key

# 系统配置
SITE_NAME=知阁 ZhiGe
SITE_URL=https://your-domain.com
ADMIN_EMAIL=admin@example.com
```

### 7.4 数据库备份

#### 7.4.1 手动备份
```bash
# 备份数据库
pg_dump -h localhost -U postgres -d zhige > backup_$(date +%Y%m%d).sql

# 恢复数据库
psql -h localhost -U postgres -d zhige < backup_20240130.sql
```

#### 7.4.2 自动备份脚本
```bash
#!/bin/bash
# backup.sh

BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="zhige"
DB_USER="postgres"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 备份数据库
pg_dump -h localhost -U $DB_USER -d $DB_NAME | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# 删除 7 天前的备份
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete

echo "Backup completed: backup_$DATE.sql.gz"
```

#### 7.4.3 定时任务
```bash
# 添加到 crontab
0 2 * * * /path/to/backup.sh
# 每天凌晨 2 点执行备份
```

### 7.5 监控与日志

#### 7.5.1 日志管理
```bash
# 应用日志
/app/work/logs/bypass/app.log

# 开发日志
/app/work/logs/bypass/dev.log

# Nginx 日志
/var/log/nginx/access.log
/var/log/nginx/error.log
```

#### 7.5.2 性能监控
```bash
# 检查 Node.js 进程
pm2 list
pm2 monit

# 检查数据库连接
psql -h localhost -U postgres -c "SELECT count(*) FROM pg_stat_activity;"

# 检查磁盘使用
df -h

# 检查内存使用
free -h
```

#### 7.5.3 错误监控
```typescript
// 集成错误监控 (如 Sentry)
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

### 7.6 安全配置

#### 7.6.1 HTTPS 配置
```nginx
# /etc/nginx/sites-available/zhige
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### 7.6.2 防火墙配置
```bash
# UFW 防火墙
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

#### 7.6.3 数据库安全
```sql
-- 修改默认密码
ALTER USER postgres WITH PASSWORD 'strong-password';

-- 创建专用数据库用户
CREATE USER zhige_user WITH PASSWORD 'strong-password';
GRANT ALL PRIVILEGES ON DATABASE zhige TO zhige_user;

-- 限制远程访问
# 编辑 pg_hba.conf
# 只允许本地连接
```

---

## 8. 系统迁移指南

### 8.1 迁移准备

#### 8.1.1 准备清单
- [ ] 新扣子账号注册
- [ ] 新项目创建
- [ ] 数据库初始化
- [ ] 对象存储配置
- [ ] 第三方服务配置
- [ ] 域名解析 (如需要)

#### 8.1.2 数据备份
```bash
# 1. 备份数据库
pg_dump -h localhost -U postgres -d zhige > full_backup.sql

# 2. 备份对象存储文件
# 通过 AWS CLI 同步到本地
aws s3 sync s3://your-bucket-name ./backup

# 3. 备份配置文件
cp .env .env.backup
cp .coze .coze.backup
```

### 8.2 迁移步骤

#### 8.2.1 Step 1: 创建新项目
```bash
# 1. 在新扣子账号下创建项目
# 使用 coze init 初始化
coze init ${COZE_WORKSPACE_PATH} --template nextjs

# 2. 安装依赖
cd ${COZE_WORKSPACE_PATH}
pnpm install

# 3. 安装项目依赖
pnpm add @aws-sdk/client-s3 @aws-sdk/lib-storage bcrypt drizzle-orm pg
pnpm add -D @types/pg @types/bcrypt typescript
```

#### 8.2.2 Step 2: 迁移代码
```bash
# 方式一: Git 推送
git remote add new-account <new-repo-url>
git push new-account main

# 方式二: 手动复制
# 1. 复制源代码
scp -r src/* user@new-server:/path/to/project/src/
scp -r public/* user@new-server:/path/to/project/public/

# 2. 复制配置文件
scp .env user@new-server:/path/to/project/
scp .coze user@new-server:/path/to/project/
```

#### 8.2.3 Step 3: 迁移数据库
```bash
# 1. 在新环境创建数据库
createdb zhige_new

# 2. 导入数据库
psql -h localhost -U postgres -d zhige_new < full_backup.sql

# 3. 验证数据
psql -h localhost -U postgres -d zhige_new -c "\dt"  # 查看所有表
psql -h localhost -U postgres -d zhige_new -c "SELECT count(*) FROM users;"  # 验证用户数据
```

#### 8.2.4 Step 4: 迁移对象存储
```bash
# 1. 配置新的 AWS S3 存储桶
aws s3 mb s3://new-bucket-name

# 2. 同步文件
aws s3 sync s3://old-bucket-name s3://new-bucket-name

# 3. 验证文件
aws s3 ls s3://new-bucket-name | head -20
```

#### 8.2.5 Step 5: 配置环境变量
```bash
# 1. 复制并修改 .env 文件
cp .env.backup .env

# 2. 修改以下配置
# - DATABASE_URL (新数据库地址)
# - AWS_S3_BUCKET (新存储桶名称)
# - SITE_URL (新域名)

# 3. 重新生成配置
# 在扣子控制台重新配置集成服务
# - 对象存储 (integration-s3-storage)
# - 数据库 (integration-postgre-database)
# - 大语言模型 (integration-doubao-seed)
```

#### 8.2.6 Step 6: 初始化系统
```bash
# 1. 运行数据库迁移
pnpm run setup:admin

# 2. 验证管理员账号
pnpm run verify:admin

# 3. 构建项目
pnpm run build

# 4. 启动服务
pnpm run start
```

### 8.3 迁移验证

#### 8.3.1 功能验证清单
- [ ] 用户注册/登录
- [ ] 文件上传/下载
- [ ] 帖子发布/评论
- [ ] 支付功能
- [ ] 权限管理
- [ ] 审核流程
- [ ] 通知系统
- [ ] 管理后台

#### 8.3.2 数据验证
```sql
-- 验证用户数据
SELECT count(*) FROM users;
SELECT count(*) FROM user_roles;

-- 验证内容数据
SELECT count(*) FROM files;
SELECT count(*) FROM posts;
SELECT count(*) FROM comments;

-- 验证交易数据
SELECT count(*) FROM orders;
SELECT count(*) FROM recharge_records;
```

#### 8.3.3 性能验证
```bash
# 检查页面加载速度
curl -w "@curl-format.txt" -o /dev/null -s https://your-domain.com

# 检查 API 响应时间
time curl -s https://your-domain.com/api/health

# 检查数据库查询性能
psql -h localhost -U postgres -d zhige -c "EXPLAIN ANALYZE SELECT * FROM users LIMIT 10;"
```

### 8.4 切换流程

#### 8.4.1 域名切换
```bash
# 1. 修改 DNS 解析
# 在域名服务商处修改 A 记录指向新服务器 IP

# 2. 等待 DNS 生效
# 通常需要 10 分钟 - 48 小时

# 3. 验证域名解析
nslookup your-domain.com
dig your-domain.com
```

#### 8.4.2 数据同步
```bash
# 在切换前执行最后一次数据同步

# 1. 导出最新数据库
pg_dump -h old-db -U postgres -d zhige > final_backup.sql

# 2. 导入到新数据库
psql -h new-db -U postgres -d zhige < final_backup.sql

# 3. 同步对象存储
aws s3 sync s3://old-bucket-name s3://new-bucket-name --delete
```

#### 8.4.3 灰度发布
```bash
# 1. 部分流量切换
# 通过负载均衡器将 10% 流量指向新服务器

# 2. 监控指标
# - 错误率
# - 响应时间
# - 数据库连接数

# 3. 逐步增加流量
# 10% → 30% → 50% → 100%

# 4. 观察一段时间后全量切换
```

### 8.5 回滚方案

#### 8.5.1 回滚准备
```bash
# 1. 保留旧系统运行
# 在新系统稳定前不关闭旧系统

# 2. 准备回滚脚本
#!/bin/bash
# rollback.sh

# 修改 DNS 指向旧服务器
# 恢复数据库到迁移前状态
# 通知相关人员
```

#### 8.5.2 回滚触发条件
- [ ] 错误率超过 5%
- [ ] 响应时间超过 3 秒
- [ ] 数据丢失或损坏
- [ ] 关键功能不可用

#### 8.5.3 回滚步骤
```bash
# 1. 切换 DNS 指向旧服务器
# 2. 检查旧系统状态
# 3. 验证关键功能
# 4. 通知用户系统迁移
# 5. 修复问题后重新迁移
```

### 8.6 迁移后优化

#### 8.6.1 性能优化
```sql
-- 创建索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_files_uploader ON files(uploader_id);
CREATE INDEX idx_posts_author ON posts(author_id);

-- 优化查询
EXPLAIN ANALYZE SELECT * FROM files WHERE uploader_id = 'user-id';

-- 更新统计信息
ANALYZE users;
ANALYZE files;
ANALYZE posts;
```

#### 8.6.2 缓存优化
```typescript
// 使用 Redis 缓存热点数据
import Redis from 'ioredis';

const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: 6379,
});

// 缓存用户信息
async function getUserInfo(userId: string) {
  const cacheKey = `user:${userId}`;
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    return JSON.parse(cached);
  }
  
  const user = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
  await redis.setex(cacheKey, 3600, JSON.stringify(user)); // 缓存 1 小时
  
  return user;
}
```

#### 8.6.3 监控告警
```typescript
// 配置监控告警
import { alert } from 'alert-manager';

// 设置告警规则
alert.addRule({
  name: 'error-rate',
  condition: 'error_rate > 0.05',
  action: 'send_email',
  recipients: ['admin@example.com'],
});

alert.addRule({
  name: 'response-time',
  condition: 'response_time > 3000',
  action: 'send_sms',
  recipients: ['admin@example.com'],
});
```

---

## 9. 附录

### 9.1 API 文档

#### 9.1.1 用户相关 API
```
POST   /api/auth/register       # 用户注册
POST   /api/auth/login          # 用户登录
POST   /api/auth/logout         # 用户登出
POST   /api/auth/reset-password # 重置密码
GET    /api/user/me             # 获取当前用户
PUT    /api/user/me             # 更新用户信息
```

#### 9.1.2 文件相关 API
```
POST   /api/files/upload        # 上传文件
GET    /api/files               # 获取文件列表
GET    /api/files/:id           # 获取文件详情
PUT    /api/files/:id           # 更新文件
DELETE /api/files/:id           # 删除文件
GET    /api/files/:id/download  # 下载文件
```

#### 9.1.3 支付相关 API
```
POST   /api/recharge            # 充值
GET    /api/recharge/records    # 充值记录
POST   /api/purchase/file       # 购买文件
GET    /api/orders              # 订单列表
POST   /api/withdraw            # 提现申请
```

### 9.2 数据字典

#### 9.2.1 用户状态枚举
```
0: 待激活
1: 正常
2: 已禁用
3: 已删除
```

#### 9.2.2 文件状态枚举
```
0: 待审核
1: 已发布
2: 已拒绝
3: 已下架
```

#### 9.2.3 订单状态枚举
```
0: 待支付
1: 已支付
2: 已取消
3: 已退款
```

### 9.3 常见问题

#### Q1: 如何添加新的权限？
A:
1. 在 permissions 表中插入新权限记录
2. 在 src/storage/database/permissionManager.ts 中添加权限检查逻辑
3. 在 src/middleware/auth.ts 中注册权限
4. 分配给相应角色

#### Q2: 如何自定义主题颜色？
A:
修改 tailwind.config.ts 中的主题配置：
```typescript
export default {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
      },
    },
  },
};
```

#### Q3: 如何添加新的支付方式？
A:
1. 在 src/lib/payment/ 下创建新的支付适配器
2. 在 src/app/api/payment/ 下添加新的 API 端点
3. 更新支付类型枚举
4. 在前端添加支付方式选择

#### Q4: 如何优化数据库查询性能？
A:
1. 为常用查询字段创建索引
2. 使用 EXPLAIN ANALYZE 分析查询
3. 避免 SELECT *，只查询需要的字段
4. 使用分页查询避免返回大量数据
5. 使用缓存减少数据库访问

#### Q5: 如何配置 CDN 加速？
A:
1. 在对象存储中配置 CDN 加速域名
2. 修改文件 URL 生成逻辑
3. 配置 CDN 缓存策略
4. 监控 CDN 命中率

### 9.4 更新日志

#### v1.0.0 (2024-01-30)
- ✅ 完成核心功能开发
- ✅ 实现用户系统
- ✅ 实现文件管理系统
- ✅ 实现社区系统
- ✅ 实现支付系统
- ✅ 实现权限管理系统
- ✅ 实现审核系统
- ✅ 实现通知系统
- ✅ 实现管理后台

---

## 10. 联系支持

如有问题，请联系：
- 技术支持: support@example.com
- 商务合作: business@example.com
- 项目地址: https://github.com/your-repo/zhige

---

**文档版本**: v1.0.0
**最后更新**: 2024-01-30
**维护人员**: 开发团队

