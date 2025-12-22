import React from 'react';
import { Card, Typography } from 'antd';
import { useLocation } from 'react-router-dom';
import MainLayout from '../../components/layout/main-layout';
import ArticleList from '../articles/article-list';
import CategoryList from '../categories/category-list';
import TagList from '../tags/tag-list';

const { Paragraph } = Typography;

const HomePage: React.FC = () => {
  const location = useLocation();

  // 根据当前路径渲染对应的内容
  const renderContent = () => {
    switch (location.pathname) {
      case '/articles':
        return <ArticleList />;
      case '/categories':
        return <CategoryList />;
      case '/tags':
        return <TagList />;
      default:
        return (
          <Card>
            <Paragraph>
              欢迎使用博客管理系统！这是一个功能完善的博客管理平台，支持文章发布、分类管理、标签管理等功能。
            </Paragraph>
          </Card>
        );
    }
  };

  return (
    <MainLayout>
      {renderContent()}
    </MainLayout>
  );
};

export default HomePage;