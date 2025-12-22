import { apiClient } from '../request';

// 用户登录接口
export interface LoginParams {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userInfo: {
    id: number;
    username: string;
    email: string;
  };
}

// 用户注册接口
export interface RegisterParams {
  username: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  userId: number;
  username: string;
  email: string;
}

// 获取用户信息接口
export interface UserInfoResponse {
  id: number;
  username: string;
  email: string;
  avatar?: string;
  createTime: string;
}

// 认证相关的 API 服务
export const authApi = {
  // 登录
  login: async (data: LoginParams): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/login', data);
    return response.data;
  },
  
  // 注册
  register: async (data: RegisterParams): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>('/auth/register', data);
    return response.data;
  },
  
  // 获取用户信息
  getUserInfo: async (userId: number): Promise<UserInfoResponse> => {
    const response = await apiClient.get<UserInfoResponse>(`/user/${userId}`);
    return response.data;
  },
  
  // 退出登录
  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  }
};