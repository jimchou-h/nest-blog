import { apiClient } from '../request';

// 分类接口
export interface Category {
  id: number;
  name: string;
  description?: string;
  sort?: number;
  isActive?: boolean;
  parentId?: number | null;
  parent?: Category | null;
  children?: Category[];
  articleCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

// 创建分类参数
export interface CreateCategoryParams {
  name: string;
  description?: string;
  sort?: number;
  parentId?: number | null;
}

// 更新分类参数
export interface UpdateCategoryParams {
  name?: string;
  description?: string;
  sort?: number;
  parentId?: number | null;
}

// 分类查询参数
export interface CategoryQueryParams {
  page?: number;
  limit?: number;
  keyword?: string;
  includeChildren?: boolean;
  parentId?: number | null;
}

// 分类列表响应（树形结构）
export type CategoryListResponse = Category[];

// API URL 常量
export const CATEGORY_API_URLS = {
  LIST: '/categories',
  DETAIL: (id: number) => `/categories/${id}`,
  CREATE: '/categories',
  UPDATE: (id: number) => `/categories/${id}`,
  DELETE: (id: number) => `/categories/${id}`,
};

// 分类API服务
export const categoryApi = {
  // 获取分类列表（树形结构）
  getCategories: async (params?: CategoryQueryParams): Promise<CategoryListResponse> => {
    const response = await apiClient.get<CategoryListResponse>(CATEGORY_API_URLS.LIST, { params });
    return response.data;
  },

  // 获取分类详情
  getCategory: async (id: number): Promise<Category> => {
    const response = await apiClient.get<Category>(CATEGORY_API_URLS.DETAIL(id));
    return response.data;
  },

  // 创建分类
  createCategory: async (data: CreateCategoryParams): Promise<Category> => {
    const response = await apiClient.post<Category>(CATEGORY_API_URLS.CREATE, data);
    return response.data;
  },

  // 更新分类
  updateCategory: async (id: number, data: UpdateCategoryParams): Promise<Category> => {
    const response = await apiClient.patch<Category>(CATEGORY_API_URLS.UPDATE(id), data);
    return response.data;
  },

  // 删除分类
  deleteCategory: async (id: number): Promise<void> => {
    await apiClient.delete(CATEGORY_API_URLS.DELETE(id));
  },
};