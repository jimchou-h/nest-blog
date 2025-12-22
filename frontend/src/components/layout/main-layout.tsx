import React, { useState, useEffect } from 'react';
import { Layout, Menu, Button, Typography } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FileTextOutlined,
  FolderOutlined,
  TagsOutlined,
  LogoutOutlined
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;
const { Title } = Typography;

// 菜单项类型
export type MenuItemType = {
  key: string;
  icon: React.ReactNode;
  label: string;
  path: string;
};

interface MainLayoutProps {
  children?: React.ReactNode;
}

const menuItems: MenuItemType[] = [
  {
    key: 'articles',
    icon: <FileTextOutlined />,
    label: '文章管理',
    path: '/articles',
  },
  {
    key: 'categories',
    icon: <FolderOutlined />,
    label: '分类管理',
    path: '/categories',
  },
  {
    key: 'tags',
    icon: <TagsOutlined />,
    label: '标签管理',
    path: '/tags',
  },
];

const MainLayout: React.FC<MainLayoutProps> = ({
  children
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedMenu, setSelectedMenu] = useState('articles');

  // 根据当前路径设置选中的菜单项
  useEffect(() => {
    const currentPath = location.pathname;
    const currentMenuItem = menuItems.find(item => item.path === currentPath);
    if (currentMenuItem) {
      setSelectedMenu(currentMenuItem.key);
    }
  }, [location.pathname]);

  const handleMenuClick = (key: string) => {
    const menuItem = menuItems.find(item => item.key === key);
    if (menuItem) {
      navigate(menuItem.path);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* 顶部导航栏 */}
      <Header style={{
        background: '#fff',
        padding: '0 20px',
        borderBottom: '1px solid #f0f0f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Title level={3} style={{ margin: 0, color: '#1890ff' }}>
          博客管理系统
        </Title>
        <Button
          type="text"
          icon={<LogoutOutlined />}
          onClick={() => {
            localStorage.removeItem('token');
            navigate('/login');
          }}
        >
          退出登录
        </Button>
      </Header>

      <Layout>
        {/* 侧边栏菜单 */}
        <Sider width={200} style={{ background: '#fff' }}>
          <Menu
            mode="inline"
            selectedKeys={[selectedMenu]}
            items={menuItems.map(item => ({
              key: item.key,
              icon: item.icon,
              label: item.label,
            }))}
            onClick={({ key }) => handleMenuClick(key)}
            style={{ height: '100%', borderRight: 0 }}
          />
        </Sider>

        {/* 内容区域 */}
        <Layout style={{ padding: '24px' }}>
          <Content style={{
            background: '#fff',
            padding: '24px',
            margin: 0,
            minHeight: 280,
          }}>
            {children}
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

export default MainLayout;