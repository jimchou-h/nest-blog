import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  message,
  Popconfirm,
  Input,
  Select,
  Row,
  Col,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  ReloadOutlined,
  PushpinOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import { articleApi, type Article, ArticleStatus, type ArticleQueryParams } from '../../api/modules/article';
import { categoryApi } from '../../api/modules/category';

const { Option } = Select;
const { Search } = Input;

interface CategoryOption {
  value: number;
  label: string;
}

const ArticleList: React.FC = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [searchParams, setSearchParams] = useState<ArticleQueryParams>({
    page: 1,
    limit: 10,
  });
  const [categories, setCategories] = useState<CategoryOption[]>([]);

  // 加载文章列表
  const loadArticles = async () => {
    setLoading(true);
    try {
      const response = await articleApi.getArticles(searchParams);
      setArticles(response.articles);
      setTotal(response.total);
    } catch (error) {
      message.error('加载文章列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 加载分类选项
  const loadCategories = async () => {
    try {
      const categoriesData = await categoryApi.getCategories();
      const options = categoriesData.map(cat => ({
        value: cat.id,
        label: cat.name,
      }));
      setCategories(options);
    } catch (error) {
      console.error('加载分类失败:', error);
    }
  };

  useEffect(() => {
    loadArticles();
    loadCategories();
  }, [searchParams]);

  // 处理搜索
  const handleSearch = (value: string) => {
    setSearchParams(prev => ({
      ...prev,
      keyword: value || undefined,
      page: 1,
    }));
  };

  // 处理状态筛选
  const handleStatusChange = (value: string | undefined) => {
    setSearchParams(prev => ({
      ...prev,
      status: value,
      page: 1,
    }));
  };

  // 处理分类筛选
  const handleCategoryChange = (value: number | undefined) => {
    setSearchParams(prev => ({
      ...prev,
      categoryId: value,
      page: 1,
    }));
  };

  // 处理分页
  const handlePageChange = (page: number, pageSize?: number) => {
    setSearchParams(prev => ({
      ...prev,
      page,
      limit: pageSize || prev.limit,
    }));
  };

  // 删除文章
  const handleDelete = async (id: number) => {
    try {
      await articleApi.deleteArticle(id);
      message.success('删除成功');
      loadArticles();
    } catch (error) {
      message.error('删除失败');
    }
  };

  // 发布/取消发布文章
  const handlePublishToggle = async (article: Article) => {
    try {
      if (article.status === ArticleStatus.DRAFT) {
        await articleApi.publishArticle(article.id);
        message.success('发布成功');
      } else {
        await articleApi.unpublishArticle(article.id);
        message.success('已取消发布');
      }
      loadArticles();
    } catch (error) {
      message.error('操作失败');
    }
  };

  // 切换置顶状态
  const handleToggleTop = async (id: number) => {
    try {
      await articleApi.toggleTopArticle(id);
      message.success('操作成功');
      loadArticles();
    } catch (error) {
      message.error('操作失败');
    }
  };

  // 表格列定义
  const columns: ColumnsType<Article> = [
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
      width: 300,
      ellipsis: true,
      render: (text: string, record) => (
        <div>
          {record.isTop && (
            <PushpinOutlined style={{ color: '#ff4d4f', marginRight: 4 }} />
          )}
          <span>{text}</span>
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const statusMap = {
          [ArticleStatus.DRAFT]: { color: 'default', text: '草稿' },
          [ArticleStatus.PUBLISHED]: { color: 'success', text: '已发布' },
          [ArticleStatus.ARCHIVED]: { color: 'warning', text: '已归档' },
        };
        const config = statusMap[status as keyof typeof statusMap];
        return <Tag color={config?.color}>{config?.text}</Tag>;
      },
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (category) => category?.name || '-',
    },
    {
      title: '浏览量',
      dataIndex: 'viewCount',
      key: 'viewCount',
      width: 80,
    },
    {
      title: '点赞数',
      dataIndex: 'likeCount',
      key: 'likeCount',
      width: 80,
    },
    {
      title: '发布时间',
      dataIndex: 'publishedAt',
      key: 'publishedAt',
      width: 180,
      render: (date: string) => date ? new Date(date).toLocaleString() : '-',
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      width: 180,
      render: (date: string) => new Date(date).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="查看">
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/articles/${record.id}`)}
            />
          </Tooltip>
          <Tooltip title="编辑">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => navigate(`/articles/edit/${record.id}`)}
            />
          </Tooltip>
          <Tooltip title={record.status === ArticleStatus.DRAFT ? '发布' : '取消发布'}>
            <Button
              type="link"
              icon={<FileTextOutlined />}
              onClick={() => handlePublishToggle(record)}
            />
          </Tooltip>
          <Tooltip title={record.isTop ? '取消置顶' : '置顶'}>
            <Button
              type="link"
              icon={<PushpinOutlined />}
              onClick={() => handleToggleTop(record.id)}
              style={{ color: record.isTop ? '#ff4d4f' : undefined }}
            />
          </Tooltip>
          <Popconfirm
            title="确定要删除这篇文章吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Tooltip title="删除">
              <Button type="link" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="文章管理"
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/articles/create')}
        >
          新建文章
        </Button>
      }
    >
      {/* 搜索和筛选区域 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Search
            placeholder="搜索文章标题或内容"
            allowClear
            onSearch={handleSearch}
            style={{ width: '100%' }}
          />
        </Col>
        <Col span={4}>
          <Select
            placeholder="文章状态"
            allowClear
            style={{ width: '100%' }}
            onChange={handleStatusChange}
          >
            <Option value={ArticleStatus.DRAFT}>草稿</Option>
            <Option value={ArticleStatus.PUBLISHED}>已发布</Option>
            <Option value={ArticleStatus.ARCHIVED}>已归档</Option>
          </Select>
        </Col>
        <Col span={4}>
          <Select
            placeholder="选择分类"
            allowClear
            style={{ width: '100%' }}
            onChange={handleCategoryChange}
            options={categories}
          />
        </Col>
        <Col span={4}>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => setSearchParams({ page: 1, limit: 10 })}
          >
            重置
          </Button>
        </Col>
      </Row>

      {/* 文章表格 */}
      <Table
        columns={columns}
        dataSource={articles}
        rowKey="id"
        loading={loading}
        pagination={{
          current: searchParams.page,
          pageSize: searchParams.limit,
          total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条`,
          onChange: handlePageChange,
        }}
        scroll={{ x: 1200 }}
      />
    </Card>
  );
};

export default ArticleList;