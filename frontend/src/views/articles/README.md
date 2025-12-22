# 文章管理模块

## 功能概述

文章管理模块提供了完整的博客文章CRUD操作，包括创建、编辑、删除、发布、置顶等功能。

## 主要功能

### 1. 文章列表页面 (`article-list.tsx`)
- **文章展示**: 以表格形式展示所有文章
- **搜索筛选**: 支持按标题、内容关键词搜索
- **状态筛选**: 按草稿、已发布、已归档状态筛选
- **分类筛选**: 按文章分类筛选
- **分页功能**: 支持分页浏览
- **操作按钮**: 
  - 查看详情
  - 编辑文章
  - 发布/取消发布
  - 置顶/取消置顶
  - 删除文章

### 2. 文章编辑页面 (`article-edit.tsx`)
- **新建文章**: 创建新的博客文章
- **编辑文章**: 修改现有文章内容
- **表单字段**:
  - 文章标题（必填）
  - 文章内容（必填，支持Markdown）
  - 文章摘要（可选）
  - 封面图片URL（可选）
  - 文章分类（可选）
  - 文章标签（多选）
  - 文章状态（草稿/已发布/已归档）
  - 是否置顶

### 3. 文章详情页面 (`article-detail.tsx`)
- **完整展示**: 显示文章的完整信息
- **互动功能**: 点赞、浏览量统计
- **快速操作**: 编辑、发布/取消发布、置顶/取消置顶
- **元信息**: 作者、创建时间、更新时间、发布时间等

## API接口

### 后端接口 (NestJS)
- `GET /articles` - 获取文章列表（支持分页和条件查询）
- `POST /articles` - 创建文章
- `GET /articles/:id` - 获取文章详情
- `PATCH /articles/:id` - 更新文章
- `DELETE /articles/:id` - 删除文章
- `POST /articles/:id/publish` - 发布文章
- `POST /articles/:id/unpublish` - 取消发布
- `POST /articles/:id/top` - 切换置顶状态
- `POST /articles/:id/view` - 增加浏览量
- `POST /articles/:id/like` - 点赞文章

### 前端API (`article.ts`)
- `articleApi.getArticles()` - 获取文章列表
- `articleApi.getArticle()` - 获取文章详情
- `articleApi.createArticle()` - 创建文章
- `articleApi.updateArticle()` - 更新文章
- `articleApi.deleteArticle()` - 删除文章
- `articleApi.publishArticle()` - 发布文章
- `articleApi.unpublishArticle()` - 取消发布
- `articleApi.toggleTopArticle()` - 切换置顶

## 路由配置

```typescript
// 文章相关路由
'/articles'           // 文章列表
'/articles/create'    // 创建文章
'/articles/edit/:id'  // 编辑文章
'/articles/:id'       // 文章详情
```

## 技术实现

### 前端技术栈
- **React 19.2.0** - 用户界面框架
- **TypeScript** - 类型安全
- **Ant Design 6.1.0** - UI组件库
- **React Router DOM 7.10.1** - 路由管理
- **Axios** - HTTP客户端

### 后端技术栈
- **NestJS** - Node.js框架
- **TypeORM** - 数据库ORM
- **MySQL** - 数据库
- **Swagger** - API文档

## 数据模型

### 文章实体 (Article Entity)
```typescript
interface Article {
  id: number;
  title: string;
  content: string;
  summary?: string;
  coverImage?: string;
  viewCount: number;
  likeCount: number;
  status: ArticleStatus;
  isTop: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  author: User;
  category?: Category;
  tags: Tag[];
}
```

## 使用说明

1. **访问文章列表**: 点击侧边栏"文章管理"菜单
2. **创建新文章**: 点击"新建文章"按钮
3. **编辑文章**: 在文章列表中点击"编辑"按钮
4. **查看文章详情**: 在文章列表中点击"查看"按钮
5. **发布文章**: 在详情页或列表页点击"发布"按钮
6. **置顶文章**: 在详情页或列表页点击"置顶"按钮

## 注意事项

- 文章内容支持Markdown格式
- 只有已发布的文章才会在前台显示
- 置顶文章会在列表顶部显示
- 删除操作需要确认，防止误删