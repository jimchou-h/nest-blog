import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Button,
  Select,
  Switch,
  message,
  Row,
  Col,
  Space,
  Typography,
} from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeftOutlined, SaveOutlined, EyeOutlined } from '@ant-design/icons';
import { articleApi, type Article, ArticleStatus, type CreateArticleParams } from '../../api/modules/article';
import { categoryApi } from '../../api/modules/category';
import { tagApi } from '../../api/modules/tag';

const { TextArea } = Input;
const { Title } = Typography;
const { Option } = Select;

interface CategoryOption {
  value: number;
  label: string;
}

interface TagOption {
  value: number;
  label: string;
}

const ArticleEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [tags, setTags] = useState<TagOption[]>([]);
  const [article, setArticle] = useState<Article | null>(null);
  const isEdit = !!id;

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

  // 加载标签选项
  const loadTags = async () => {
    try {
      const tagsData = await tagApi.getTags();
      const options = tagsData.data.map(tag => ({
        value: tag.id,
        label: tag.name,
      }));
      setTags(options);
    } catch (error) {
      console.error('加载标签失败:', error);
    }
  };

  // 加载文章详情
  const loadArticle = async () => {
    if (!id) return;
    
    setLoading(true);
    try {
      const articleData = await articleApi.getArticle(parseInt(id));
      setArticle(articleData);
      form.setFieldsValue({
        title: articleData.title,
        content: articleData.content,
        summary: articleData.summary,
        coverImage: articleData.coverImage,
        status: articleData.status,
        isTop: articleData.isTop,
        categoryId: articleData.category?.id,
        tagIds: articleData.tags?.map(tag => tag.id),
      });
    } catch (error) {
      message.error('加载文章失败');
      navigate('/articles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
    loadTags();
    if (isEdit) {
      loadArticle();
    }
  }, [id]);

  // 保存文章
  const handleSave = async (values: any) => {
    setSaving(true);
    try {
      const params: CreateArticleParams = {
        title: values.title,
        content: values.content,
        summary: values.summary,
        coverImage: values.coverImage,
        status: values.status,
        isTop: values.isTop || false,
        categoryId: values.categoryId,
        tagIds: values.tagIds,
      };

      if (isEdit && article) {
        await articleApi.updateArticle(article.id, params);
        message.success('更新成功');
      } else {
        await articleApi.createArticle(params);
        message.success('创建成功');
      }
      
      navigate('/articles');
    } catch (error) {
      message.error(isEdit ? '更新失败' : '创建失败');
    } finally {
      setSaving(false);
    }
  };

  // 预览文章
  const handlePreview = () => {
    if (article) {
      window.open(`/articles/preview/${article.id}`, '_blank');
    }
  };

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
            {isEdit ? '编辑文章' : '新建文章'}
          </Title>
        </Space>
      }
      extra={
        isEdit && article && (
          <Button
            icon={<EyeOutlined />}
            onClick={handlePreview}
          >
            预览
          </Button>
        )
      }
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSave}
        initialValues={{
          status: ArticleStatus.DRAFT,
          isTop: false,
        }}
      >
        <Row gutter={16}>
          <Col span={16}>
            <Form.Item
              name="title"
              label="文章标题"
              rules={[{ required: true, message: '请输入文章标题' }]}
            >
              <Input placeholder="请输入文章标题" />
            </Form.Item>

            <Form.Item
              name="content"
              label="文章内容"
              rules={[{ required: true, message: '请输入文章内容' }]}
            >
              <TextArea
                rows={20}
                placeholder="请输入文章内容（支持Markdown格式）"
              />
            </Form.Item>
          </Col>

          <Col span={8}>
            <Form.Item
              name="summary"
              label="文章摘要"
            >
              <TextArea
                rows={4}
                placeholder="请输入文章摘要（可选）"
              />
            </Form.Item>

            <Form.Item
              name="coverImage"
              label="封面图片URL"
            >
              <Input placeholder="请输入封面图片URL" />
            </Form.Item>

            <Form.Item
              name="categoryId"
              label="文章分类"
            >
              <Select placeholder="请选择分类" allowClear>
                {categories.map(cat => (
                  <Option key={cat.value} value={cat.value}>
                    {cat.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="tagIds"
              label="文章标签"
            >
              <Select
                mode="multiple"
                placeholder="请选择标签"
                allowClear
                options={tags}
              />
            </Form.Item>

            <Form.Item
              name="status"
              label="文章状态"
            >
              <Select>
                <Option value={ArticleStatus.DRAFT}>草稿</Option>
                <Option value={ArticleStatus.PUBLISHED}>已发布</Option>
                <Option value={ArticleStatus.ARCHIVED}>已归档</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="isTop"
              label="是否置顶"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>

            <Form.Item>
              <Space>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={saving}
                  icon={<SaveOutlined />}
                >
                  {isEdit ? '更新文章' : '创建文章'}
                </Button>
                <Button onClick={() => navigate('/articles')}>
                  取消
                </Button>
              </Space>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Card>
  );
};

export default ArticleEdit;