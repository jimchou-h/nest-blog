// API 基础配置
export const API_BASE_URL = 'http://127.0.0.1:3000';

// 请求超时时间
export const REQUEST_TIMEOUT = 10000;

// 请求头配置
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
};

// 错误码映射
export const ERROR_CODES = {
  SUCCESS: 200,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
};

// 响应数据结构
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

// 分页响应数据结构
export interface PaginatedResponse<T = any> {
  code: number;
  message: string;
  data: {
    list: T[];
    total: number;
    page: number;
    pageSize: number;
  };
}