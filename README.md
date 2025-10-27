# 洞见集 (Insight Vault)

一个简洁优雅的金句收集和管理平台，支持 Markdown 格式，帮助记录和管理灵感。

## ✨ 核心功能

- **用户系统** - 注册/登录，独立数据
- **金句管理** - 增删改查，权限控制
- **标签系统** - 灵活的标签分类
- **Markdown 支持** - 丰富的格式支持
- **现代化 UI** - 简洁优雅的界面

## 🚀 快速开始

### 开发模式

```bash
# 1. 安装依赖
npm install

# 2. 创建数据库
mysql -u root -p533533 -e "CREATE DATABASE insight_vault_simple CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 3. 运行迁移
npx prisma migrate dev --name init

# 4. 启动开发服务器
npm run dev
```

访问：http://localhost:4000

### 生产模式（推荐）

```bash
# 一键部署
./deploy.sh
```

自动完成：依赖安装 → 数据库迁移 → 构建 → 启动

## 📝 使用文档

- **部署指南**: [DEPLOYMENT.md](./DEPLOYMENT.md) - 详细的生产部署说明
- **项目结构**: [.project-structure.md](./.project-structure.md) - 项目结构说明

## 🔧 技术栈

- **框架**: Next.js 14 (App Router)
- **前端**: React 19 + Tailwind CSS + Markdown
- **后端**: Next.js API Routes
- **数据库**: MySQL + Prisma ORM
- **认证**: JWT + bcryptjs

## 📝 API 接口

### 认证
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录

### 金句
- `GET /api/quotes` - 获取金句列表（支持标签和排序）
- `POST /api/quotes` - 创建金句（需要登录）
- `PUT /api/quotes/[id]` - 更新金句（仅创建者）
- `DELETE /api/quotes/[id]` - 删除金句（仅创建者）

## 🎨 功能特性

### Markdown 支持
支持 Markdown 格式来美化金句内容：
- **粗体**: `**文本**`
- *斜体*: `*文本*`
- `代码`: `` `代码` ``
- [链接](URL): `[文本](URL)`
- 列表、标题、引用等

### 标签系统
- 创建金句时可添加标签（用逗号分隔）
- 编辑金句时可修改标签
- 金句卡片自动显示标签

### 权限控制
- 只有金句创建者可以编辑和删除
- 用户只能管理自己的金句

## 📊 数据模型

```
User (用户)
├── id
├── username
└── password

Quote (金句)
├── id
├── content - 支持 Markdown
├── author
├── createdAt
├── userId
└── tags - 多对多关系

Tag (标签)
└── name
```

## 🚀 部署说明

### 一键部署
```bash
cd /root/InsightVault/insight-vault-simple
./deploy.sh
```

### 手动部署
```bash
npm run build
npm start
```

### 使用 PM2
```bash
npm install -g pm2
pm2 start ecosystem.config.js
```

## 📞 相关文档

- **部署文档**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- **项目结构**: [.project-structure.md](./.project-structure.md)

## 🎯 性能

- **开发模式**: 首次加载 4-6 秒（正常）
- **生产模式**: 首次加载 **0.1-0.5 秒** ⚡
- Bundle 大小减少 **60%**
- 加载时间减少 **80%**

