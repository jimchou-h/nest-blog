import React, { useState, useEffect } from 'react';
import {
  Card,
  Typography,
  Button,
  Space,
  Tag,
  Divider,
  Row,
  Col,
  Statistic,
  message,
} from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeftOutlined,
  EditOutlined,
  EyeOutlined,
  LikeOutlined,
  PushpinOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { articleApi, type Article, ArticleStatus } from '../../api/modules/article';

const { Title, Paragraph } = Typography;

const ArticleDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(false);

  // 加载文章详情
  const loadArticle = async () => {
    if (!id) return;
    
    setLoading(true);
    try {
      const articleData = await articleApi.getArticle(parseInt(id));
      setArticle(articleData);
    } catch (error) {
      message.error('加载文章失败');
      navigate('/articles');
    } finally {
      setLoading(false);
    }
  };

  // 增加浏览量
  const incrementViewCount = async () => {
    if (!id) return;
    try {
      await articleApi.incrementViewCount(parseInt(id));
    } catch (error) {
      console.error('增加浏览量失败:', error);
    }
  };

  // 点赞文章
  const handleLike = async () => {
    if (!id) return;
    try {
      const result = await articleApi.toggleLike(parseInt(id));
      if (result.isLiked) {
        message.success('点赞成功');
        setArticle(prev => prev ? { ...prev, likeCount: result.likeCount } : null);
      }
    } catch (error) {
      message.error('点赞失败');
    }
  };

  // 发布/取消发布文章
  const handlePublishToggle = async () => {
    if (!article) return;
    
    try {
      if (article.status === ArticleStatus.DRAFT) {
        await articleApi.publishArticle(article.id);
        message.success('发布成功');
      } else {
        await articleApi.unpublishArticle(article.id);
        message.success('已取消发布');
      }
      loadArticle();
    } catch (error) {
      message.error('操作失败');
    }
  };

  // 切换置顶状态
  const handleToggleTop = async () => {
    if (!article) return;
    
    try {
      await articleApi.toggleTopArticle(article.id);
      message.success('操作成功');
      loadArticle();
    } catch (error) {
      message.error('操作失败');
    }
  };

  useEffect(() => {
    if (id) {
      loadArticle();
      incrementViewCount();
    }
  }, [id]);

  if (!article) {
    return <Card loading={loading} />;
  }

  const statusMap = {
    [ArticleStatus.DRAFT]: { color: 'default', text: '草稿' },
    [ArticleStatus.PUBLISHED]: { color: 'success', text: '已发布' },
    [ArticleStatus.ARCHIVED]: { color: 'warning', text: '已归档' },
  };
  const statusConfig = statusMap[article.status as keyof typeof statusMap];

  return (
    <Card
      loading={loading}
      title={
        <Space>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/articles')}
          >
            返回
          </Button>
          <Title level={4} style={{ margin: 0 }}>
            文章详情
          </Title>
        </Space>
      }
      extra={
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => navigate(`/articles/edit/${article.id}`)}
          >
            编辑
          </Button>
          <Button
            icon={<FileTextOutlined />}
            onClick={handlePublishToggle}
          >
            {article.status === ArticleStatus.DRAFT ? '发布' : '取消发布'}
          </Button>
          <Button
            icon={<PushpinOutlined />}
            onClick={handleToggleTop}
            type={article.isTop ? 'primary' : 'default'}
          >
            {article.isTop ? '取消置顶' : '置顶'}
          </Button>
        </Space>
      }
    >
      {/* 文章头部信息 */}
      <div style={{ marginBottom: 24 }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              {article.isTop && (
                <PushpinOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />
              )}
              <Title level={2} style={{ margin: 0 }}>
                {article.title}
              </Title>
            </div>
            
            <Space size={[8, 16]} wrap>
              <Tag color={statusConfig.color}>{statusConfig.text}</Tag>
              {article.category && (
                <Tag color="blue">{article.category.name}</Tag>
              )}
              {article.tags?.map(tag => (
                <Tag key={tag.id} color="green">{tag.name}</Tag>
              ))}
            </Space>
          </Col>
          
          <Col>
            <Space size="large">
              <Statistic title="浏览量" value={article.viewCount} prefix={<EyeOutlined />} />
              <Statistic title="点赞数" value={article.likeCount} prefix={<LikeOutlined />} />
            </Space>
          </Col>
        </Row>
      </div>

      {/* 文章摘要 */}
      {article.summary && (
        <Card type="inner" title="文章摘要" style={{ marginBottom: 16 }}>
          <Paragraph>{article.summary}</Paragraph>
        </Card>
      )}

      {/* 封面图片 */}
      {article.coverImage && (
        <div style={{ marginBottom: 16, textAlign: 'center' }}>
          <img
            src={article.coverImage}
            alt="封面"
            style={{ maxWidth: '100%', maxHeight: 400, borderRadius: 8 }}
          />
        </div>
      )}

      <Divider />

      {/* 文章内容 */}
      <Card type="inner" title="文章内容">
        <div
          style={{
            lineHeight: 1.8,
            fontSize: '16px',
            whiteSpace: 'pre-wrap',
          }}
        >
          {article.content}
        </div>
      </Card>

      {/* 文章元信息 */}
      <Divider />
      <Row gutter={16}>
        <Col span={8}>
          <Card type="inner" title="基本信息" size="small">
            <p><strong>作者:</strong> {article.author?.nickname || article.author?.username}</p>
            <p><strong>创建时间:</strong> {new Date(article.createdAt).toLocaleString()}</p>
            <p><strong>更新时间:</strong> {new Date(article.updatedAt).toLocaleString()}</p>
            {article.publishedAt && (
              <p><strong>发布时间:</strong> {new Date(article.publishedAt).toLocaleString()}</p>
            )}
          </Card>
        </Col>
        
        <Col span={8}>
          <Card type="inner" title="互动统计" size="small">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button
                type="primary"
                icon={<LikeOutlined />}
                onClick={handleLike}
                block
              >
                点赞 ({article.likeCount})
              </Button>
              <Button
                icon={<EyeOutlined />}
                block
                disabled
              >
                浏览 ({article.viewCount})
              </Button>
            </Space>
          </Card>
        </Col>
        
        <Col span={8}>
          <Card type="inner" title="快速操作" size="small">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button
                icon={<EditOutlined />}
                onClick={() => navigate(`/articles/edit/${article.id}`)}
                block
              >
                编辑文章
              </Button>
              <Button
                icon={<FileTextOutlined />}
                onClick={handlePublishToggle}
                block
              >
                {article.status === ArticleStatus.DRAFT ? '发布文章' : '取消发布'}
              </Button>
              <Button
                icon={<PushpinOutlined />}
                onClick={handleToggleTop}
                type={article.isTop ? 'primary' : 'default'}
                block
              >
                {article.isTop ? '取消置顶' : '置顶文章'}
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>
    </Card>
  );
};

export default ArticleDetail;