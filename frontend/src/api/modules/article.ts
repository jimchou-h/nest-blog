import { apiClient } from '../request';

// 文章状态枚举
export const ArticleStatus = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
} as const;

// 文章接口
export interface Article {
  id: number;
  title: string;
  content: string;
  summary?: string;
  coverImage?: string;
  viewCount: number;
  likeCount: number;
  status: string;
  isTop: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: number;
    username: string;
    nickname?: string;
  };
  category?: {
    id: number;
    name: string;
  } | null;
  tags?: Array<{
    id: number;
    name: string;
  }>;
}

// 创建文章参数
export interface CreateArticleParams {
  title: string;
  content: string;
  summary?: string;
  coverImage?: string;
  status?: string;
  isTop?: boolean;
  categoryId?: number;
  tagIds?: number[];
}

// 更新文章参数
export interface UpdateArticleParams extends Partial<CreateArticleParams> {}

// 文章查询参数
export interface ArticleQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  categoryId?: number;
  tagIds?: number[];
  keyword?: string;
  authorId?: number;
}

// 文章列表响应
export interface ArticleListResponse {
  articles: Article[];
  total: number;
}

// API URL 常量
export const ARTICLE_API_URLS = {
  LIST: '/articles',
  DETAIL: (id: number) => `/articles/${id}`,
  CREATE: '/articles',
  UPDATE: (id: number) => `/articles/${id}`,
  DELETE: (id: number) => `/articles/${id}`,
  PUBLISH: (id: number) => `/articles/${id}/publish`,
  UNPUBLISH: (id: number) => `/articles/${id}/unpublish`,
  TOGGLE_TOP: (id: number) => `/articles/${id}/top`,
  INCREMENT_VIEW: (id: number) => `/articles/${id}/view`,
  TOGGLE_LIKE: (id: number) => `/articles/${id}/like`,
  SEARCH_SUGGESTIONS: '/articles/search/suggestions',
  POPULAR_LIST: '/articles/popular/list',
  RECENT_LIST: '/articles/recent/list',
  RELATED: (id: number) => `/articles/${id}/related`,
};

// 文章API服务
export const articleApi = {
  // 获取文章列表
  getArticles: async (params?: ArticleQueryParams): Promise<ArticleListResponse> => {
    const response = await apiClient.get<ArticleListResponse>(ARTICLE_API_URLS.LIST, { params });
    return response.data;
  },

  // 获取文章详情
  getArticle: async (id: number): Promise<Article> => {
    const response = await apiClient.get<Article>(ARTICLE_API_URLS.DETAIL(id));
    return response.data;
  },

  // 创建文章
  createArticle: async (data: CreateArticleParams): Promise<Article> => {
    const response = await apiClient.post<Article>(ARTICLE_API_URLS.CREATE, data);
    return response.data;
  },

  // 更新文章
  updateArticle: async (id: number, data: UpdateArticleParams): Promise<Article> => {
    const response = await apiClient.patch<Article>(ARTICLE_API_URLS.UPDATE(id), data);
    return response.data;
  },

  // 删除文章
  deleteArticle: async (id: number): Promise<void> => {
    await apiClient.delete(ARTICLE_API_URLS.DELETE(id));
  },

  // 发布文章
  publishArticle: async (id: number): Promise<Article> => {
    const response = await apiClient.post<Article>(ARTICLE_API_URLS.PUBLISH(id));
    return response.data;
  },

  // 取消发布文章
  unpublishArticle: async (id: number): Promise<Article> => {
    const response = await apiClient.post<Article>(ARTICLE_API_URLS.UNPUBLISH(id));
    return response.data;
  },

  // 切换置顶状态
  toggleTopArticle: async (id: number): Promise<Article> => {
    const response = await apiClient.post<Article>(ARTICLE_API_URLS.TOGGLE_TOP(id));
    return response.data;
  },

  // 增加浏览量
  incrementViewCount: async (id: number): Promise<void> => {
    await apiClient.post(ARTICLE_API_URLS.INCREMENT_VIEW(id));
  },

  // 点赞文章
  toggleLike: async (id: number): Promise<{ likeCount: number; isLiked: boolean }> => {
    const response = await apiClient.post<{ likeCount: number; isLiked: boolean }>(ARTICLE_API_URLS.TOGGLE_LIKE(id));
    return response.data;
  },

  // 获取搜索建议
  getSearchSuggestions: async (keyword: string, limit?: number): Promise<string[]> => {
    const response = await apiClient.get<string[]>(ARTICLE_API_URLS.SEARCH_SUGGESTIONS, {
      params: { keyword, limit },
    });
    return response.data;
  },

  // 获取热门文章
  getPopularArticles: async (limit?: number): Promise<Article[]> => {
    const response = await apiClient.get<Article[]>(ARTICLE_API_URLS.POPULAR_LIST, {
      params: { limit },
    });
    return response.data;
  },

  // 获取最新文章
  getRecentArticles: async (limit?: number): Promise<Article[]> => {
    const response = await apiClient.get<Article[]>(ARTICLE_API_URLS.RECENT_LIST, {
      params: { limit },
    });
    return response.data;
  },

  // 获取相关文章
  getRelatedArticles: async (articleId: number, limit?: number): Promise<Article[]> => {
    const response = await apiClient.get<Article[]>(ARTICLE_API_URLS.RELATED(articleId), {
      params: { limit },
    });
    return response.data;
  },
};