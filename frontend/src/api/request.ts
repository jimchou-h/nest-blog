import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';
import { message } from 'antd';
import { API_BASE_URL, DEFAULT_HEADERS, ERROR_CODES } from './config';


// 创建 axios 实例
const createAxiosInstance = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    headers: DEFAULT_HEADERS,
    timeout: 10000,
  });

  // 请求拦截器
  instance.interceptors.request.use(
    (config: any) => {
      // 添加 token
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error: any) => {
      return Promise.reject(error);
    }
  );

  // 响应拦截器
  instance.interceptors.response.use(
    (response: AxiosResponse<any>) => {
      const backendResult = response.data;
      
      // 处理业务错误
      if (backendResult.code !== ERROR_CODES.SUCCESS) {
        throw new Error(backendResult.describe || '请求失败');
      }

      // 直接返回后端数据，让调用方处理
      return backendResult;
    },
    (error: any) => {
      console.error('API请求错误:', error);
      
      // 处理401未授权错误
      if (error.response?.status === 401) {
        message.error('登录已过期，请重新登录');
        // 清除本地存储的token
        localStorage.removeItem('token');
        // 跳转到登录页
        window.location.href = '/login';
        return Promise.reject(error);
      }
      
      if (error.response?.data?.describe) {
        message.error(error.response.data.describe);
      } else if (error.message) {
        message.error(error.message);
      } else {
        message.error('网络错误，请稍后重试');
      }
      return Promise.reject(error);
    }
  );

  return instance;
};

export const apiClient = createAxiosInstance();
