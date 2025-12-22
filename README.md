# Blog Management System

一个基于 NestJS + React 的现代化博客管理系统，使用 pnpm workspace 进行统一管理。

## 🚀 特性

- **前后端分离架构**：前端使用 React + Ant Design，后端使用 NestJS
- **JWT 认证授权**：完整的用户登录、权限验证机制
- **RESTful API**：规范的接口设计，支持 Swagger 文档
- **TypeScript 全栈**：前后端均使用 TypeScript 开发
- **模块化设计**：清晰的代码结构和业务模块划分

## 📁 项目结构

```
blog-manage/
├── frontend/                 # 前端项目 (React + Vite + Ant Design)
│   ├── src/
│   │   ├── api/             # API 接口定义
│   │   ├── components/      # 公共组件
│   │   ├── router/          # 路由配置
│   │   └── views/           # 页面组件
│   └── package.json
├── backend/                  # 后端项目 (NestJS + MySQL)
│   ├── src/
│   │   ├── article/         # 文章模块
│   │   ├── auth/            # 认证模块
│   │   ├── category/        # 分类模块
│   │   ├── login/           # 登录模块
│   │   ├── tag/             # 标签模块
│   │   ├── user/            # 用户模块
│   │   └── utils/           # 工具类
│   └── package.json
├── apps/web/                # 其他应用（预留）
├── package.json             # 根目录配置
└── pnpm-workspace.yaml      # Workspace 配置
```

## 🛠️ 技术栈

### 前端技术栈
- **框架**: React 19 + TypeScript
- **构建工具**: Vite
- **UI 组件库**: Ant Design
- **路由**: React Router DOM
- **HTTP 客户端**: Axios
- **状态管理**: ahooks
- **包管理**: pnpm

### 后端技术栈
- **框架**: NestJS + TypeScript
- **数据库**: MySQL + TypeORM
- **认证**: JWT + Passport
- **API 文档**: Swagger/OpenAPI
- **数据验证**: class-validator
- **测试**: Jest

## 📦 环境要求

- Node.js >= 18.x
- pnpm >= 9.x
- MySQL >= 5.7

## ⚡ 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd blog-manage
```

### 2. 安装依赖

```bash
# 安装所有项目的依赖
pnpm install-all

# 或分别安装
pnpm install
```

### 3. 数据库配置

创建 MySQL 数据库 `nesttest`，然后在 `backend/src/app.module.ts` 中修改数据库连接配置：

```typescript
TypeOrmModule.forRoot({
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'root',
  password: '123456',
  database: 'nesttest',
  entities: [__dirname + '/**/*.entity{.ts,.js}'],
  synchronize: true, // 生产环境建议设为 false
}),
```

### 4. 启动项目

```bash
# 同时启动前后端（推荐）
pnpm dev

# 或分别启动
pnpm --filter @blog-manage/frontend start
pnpm --filter @blog-manage/backend start
```

### 5. 访问应用

- 前端应用：http://localhost:5173
- 后端 API：http://localhost:3000
- API 文档：http://localhost:3000/api

## 📋 可用脚本

### 根目录脚本

```bash
# 安装所有依赖
pnpm install-all

# 同时启动前后端开发服务器
pnpm dev

# 构建所有项目
pnpm build
```

### 前端项目脚本

```bash
# 进入前端目录
cd frontend

# 启动开发服务器
pnpm start

# 构建生产版本
pnpm build

# 代码检查
pnpm lint

# 预览构建结果
pnpm preview
```

### 后端项目脚本

```bash
# 进入后端目录
cd backend

# 启动开发服务器（带热重载）
pnpm start

# 构建项目
pnpm build

# 运行测试
pnpm test

# 运行 E2E 测试
pnpm test:e2e

# 代码格式化
pnpm format

# 代码检查
pnpm lint
```

## 🔧 开发指南

### 添加新功能模块

1. **后端模块**：使用 NestJS CLI 生成新模块
2. **前端页面**：在 `src/views/` 下创建新页面组件
3. **API 接口**：在 `src/api/modules/` 下定义接口
4. **路由配置**：在 `src/router/index.tsx` 中添加路由

### 数据库迁移

项目使用 TypeORM 的 synchronize 功能自动同步数据库结构。生产环境建议使用迁移文件：

```bash
# 生成迁移文件
npm run typeorm:generate -- -n MigrationName

# 运行迁移
npm run typeorm:run
```

## 🧪 测试

### 后端测试

```bash
cd backend

# 运行单元测试
pnpm test

# 运行 E2E 测试
pnpm test:e2e

# 运行测试覆盖率
pnpm test:cov
```

## 📖 API 文档

项目集成了 Swagger，启动后端服务后访问：
- http://localhost:3000/api

文档包含所有 API 接口的详细说明、请求参数和响应格式。

## 🔒 安全特性

- JWT Token 认证
- 密码加密存储（bcryptjs）
- 输入数据验证（class-validator）
- CORS 跨域配置
- SQL 注入防护（TypeORM）

## 🚀 部署

### 生产环境构建

```bash
# 构建所有项目
pnpm build

# 启动生产环境后端
cd backend && pnpm start:prod
```

### Docker 部署（可选）

提供 Dockerfile 和 docker-compose.yml 用于容器化部署。

## 🤝 贡献指南

1. Fork 本项目
2. 创建功能分支：`git checkout -b feature/AmazingFeature`
3. 提交更改：`git commit -m 'Add some AmazingFeature'`
4. 推送分支：`git push origin feature/AmazingFeature`
5. 提交 Pull Request

## 📄 许可证

本项目采用 MIT 许可证。

## 🙏 致谢

感谢以下开源项目：
- [NestJS](https://nestjs.com/)
- [React](https://reactjs.org/)
- [Ant Design](https://ant.design/)
- [TypeORM](https://typeorm.io/)