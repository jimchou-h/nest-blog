import { apiClient } from '../request';

// 标签接口
export interface Tag {
  id: number;
  name: string;
  description?: string;
  articleCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

// 创建标签参数
export interface CreateTagParams {
  name: string;
  description?: string;
}

// 更新标签参数
export interface UpdateTagParams {
  name?: string;
  description?: string;
}

// 标签查询参数
export interface TagQueryParams {
  page?: number;
  limit?: number;
  keyword?: string;
}

// 标签列表响应
export interface TagListResponse {
  data: Tag[];
  total: number;
  page: number;
  limit: number;
}

// API URL 常量
export const TAG_API_URLS = {
  LIST: '/tags',
  DETAIL: (id: number) => `/tags/${id}`,
  CREATE: '/tags',
  UPDATE: (id: number) => `/tags/${id}`,
  DELETE: (id: number) => `/tags/${id}`,
  BATCH_CREATE: '/tags/batch',
  POPULAR: (limit?: number) => limit ? `/tags/popular?limit=${limit}` : '/tags/popular',
  STATISTICS: '/tags/statistics/overview'
};

// 标签API服务
export const tagApi = {
  // 获取标签列表
  getTags: async (params?: TagQueryParams): Promise<TagListResponse> => {
    const response = await apiClient.get<TagListResponse>(TAG_API_URLS.LIST, { params });
    return response.data;
  },

  // 获取标签详情
  getTag: async (id: number): Promise<Tag> => {
    const response = await apiClient.get<Tag>(TAG_API_URLS.DETAIL(id));
    return response.data;
  },

  // 创建标签
  createTag: async (data: CreateTagParams): Promise<Tag> => {
    const response = await apiClient.post<Tag>(TAG_API_URLS.CREATE, data);
    return response.data;
  },

  // 更新标签
  updateTag: async (id: number, data: UpdateTagParams): Promise<Tag> => {
    const response = await apiClient.patch<Tag>(TAG_API_URLS.UPDATE(id), data);
    return response.data;
  },

  // 删除标签
  deleteTag: async (id: number): Promise<void> => {
    await apiClient.delete(TAG_API_URLS.DELETE(id));
  },

  // 批量创建标签
  batchCreateTags: async (data: CreateTagParams[]): Promise<Tag[]> => {
    const response = await apiClient.post<Tag[]>(TAG_API_URLS.BATCH_CREATE, data);
    return response.data;
  },

  // 获取热门标签
  getPopularTags: async (limit?: number): Promise<Tag[]> => {
    const params = limit ? { limit } : undefined;
    const response = await apiClient.get<Tag[]>(TAG_API_URLS.POPULAR(limit), { params });
    return response.data;
  },

  // 获取标签统计
  getTagStatistics: async (): Promise<any> => {
    const response = await apiClient.get(TAG_API_URLS.STATISTICS);
    return response.data;
  }
};