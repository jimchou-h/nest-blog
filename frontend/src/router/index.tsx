import type { RouteObject } from 'react-router-dom';
import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from '../views/home/home-page';
import LoginPage from '../views/login/login-page';
import ArticleDetail from '../views/articles/article-detail';
import ArticleEdit from '../views/articles/article-edit';
import AuthGuard from './auth-guard';

// 定义路由配置
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Navigate to="/articles" replace />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/articles',
    element: (
      <AuthGuard>
        <HomePage />
      </AuthGuard>
    ),
  },
  {
    path: '/articles/create',
    element: (
      <AuthGuard>
        <ArticleEdit />
      </AuthGuard>
    ),
  },
  {
    path: '/articles/edit/:id',
    element: (
      <AuthGuard>
        <ArticleEdit />
      </AuthGuard>
    ),
  },
  {
    path: '/articles/:id',
    element: (
      <AuthGuard>
        <ArticleDetail />
      </AuthGuard>
    ),
  },
  {
    path: '/categories',
    element: (
      <AuthGuard>
        <HomePage />
      </AuthGuard>
    ),
  },
  {
    path: '/tags',
    element: (
      <AuthGuard>
        <HomePage />
      </AuthGuard>
    ),
  },
];

// 路由组件，用于在App中渲染路由
export const AppRoutes = () => {
  return (
    <Routes>
      {routes.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      ))}
    </Routes>
  );
};