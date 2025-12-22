import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  message,
  Popconfirm,
  Tag as AntTag,
  Tooltip
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { tagApi } from '../../api/modules/tag';
import type { Tag } from '../../api/modules/tag';

const TagList: React.FC = () => {
  const [tags, setTags] = useState<Tag[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [searchKeyword, setSearchKeyword] = useState('');

  const [listLoading, setListLoading] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);

  // 获取标签列表
  const fetchTags = async (params?: { page?: number; limit?: number; keyword?: string }) => {
    setListLoading(true);
    try {
      const response = await tagApi.getTags({
        page: params?.page || pagination.current,
        limit: params?.limit || pagination.pageSize,
        keyword: params?.keyword !== undefined ? params.keyword : searchKeyword
      });
      
      if (response) {
        setTags(response.data);
        setPagination(prev => ({
          ...prev,
          total: response.total,
          current: response.page,
          pageSize: response.limit
        }));
      }
    } catch (error) {
      console.error('获取标签列表失败:', error);
      message.error('获取标签列表失败');
    } finally {
      setListLoading(false);
    }
  };
  


  // 初始加载
  useEffect(() => {
    fetchTags();
  }, []);

  // 处理表格分页变化
  const handleTableChange = (paginationConfig: any) => {
    setPagination(paginationConfig);
    fetchTags({
      page: paginationConfig.current,
      limit: paginationConfig.pageSize,
      keyword: searchKeyword
    });
  };

  // 搜索标签
  const handleSearch = () => {
    setPagination(prev => ({ ...prev, current: 1 }));
    fetchTags({ page: 1, keyword: searchKeyword });
  };

  // 重置搜索
  const handleReset = () => {
    setSearchKeyword('');
    setPagination(prev => ({ ...prev, current: 1 }));
    fetchTags({ page: 1, keyword: '' });
  };

  // 打开创建标签模态框
  const handleCreate = () => {
    setEditingTag(null);
    form.resetFields();
    setModalVisible(true);
  };

  // 打开编辑标签模态框
  const handleEdit = (tag: Tag) => {
    setEditingTag(tag);
    form.setFieldsValue({
      name: tag.name,
      description: tag.description || ''
    });
    setModalVisible(true);
  };

  // 提交表单（创建/更新）
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      if (editingTag) {
        // 更新标签
        setUpdateLoading(true);
        try {
          await tagApi.updateTag(editingTag.id, values);
          message.success('标签更新成功');
          setModalVisible(false);
          fetchTags();
        } catch (error) {
          console.error('更新标签失败:', error);
          message.error(error instanceof Error ? error.message : '更新失败');
        } finally {
          setUpdateLoading(false);
        }
      } else {
        // 创建标签
        setCreateLoading(true);
        try {
          await tagApi.createTag(values);
          message.success('标签创建成功');
          setModalVisible(false);
          fetchTags();
        } catch (error) {
          console.error('创建标签失败:', error);
          message.error(error instanceof Error ? error.message : '创建失败');
        } finally {
          setCreateLoading(false);
        }
      }
    } catch (error) {
      console.error('表单验证失败:', error);
      message.error('请检查表单数据');
    }
  };

  // 删除标签
  const handleDelete = async (id: number) => {
    setDeleteLoading(id);
    try {
      await tagApi.deleteTag(id);
      message.success('标签删除成功');
      fetchTags();
    } catch (error) {
      console.error('删除标签失败:', error);
      message.error(error instanceof Error ? error.message : '删除失败');
    } finally {
      setDeleteLoading(null);
    }
  };

  // 表格列定义
  const columns: ColumnsType<Tag> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      sorter: (a, b) => a.id - b.id,
    },
    {
      title: '标签名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <AntTag color="blue">{name}</AntTag>
      ),
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '文章数量',
      dataIndex: 'articleCount',
      key: 'articleCount',
      width: 100,
      render: (count: number) => count || 0,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => date ? new Date(date).toLocaleString() : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="编辑">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="确定要删除这个标签吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Tooltip title="删除">
              <Button
                type="link"
                danger
                icon={<DeleteOutlined />}
                loading={deleteLoading === record.id}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title="标签管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            新建标签
          </Button>
        }
      >
        {/* 搜索区域 */}
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Input
              placeholder="输入标签名称搜索"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              style={{ width: 200 }}
              onPressEnter={handleSearch}
            />
            <Button
              type="primary"
              icon={<SearchOutlined />}
              onClick={handleSearch}
            >
              搜索
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={handleReset}
            >
              重置
            </Button>
          </Space>
        </div>

        {/* 标签表格 */}
        <Table
          columns={columns}
          dataSource={tags}
          rowKey="id"
          loading={listLoading || createLoading || updateLoading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `第 ${range[0]}-${range[1]} 条，共 ${total} 条`,
          }}
          onChange={handleTableChange}
        />
      </Card>

      {/* 创建/编辑标签模态框 */}
      <Modal
        title={editingTag ? '编辑标签' : '新建标签'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        confirmLoading={createLoading || updateLoading}
      >
        <Form
          form={form}
          layout="vertical"
          name="tagForm"
        >
          <Form.Item
            name="name"
            label="标签名称"
            rules={[
              { required: true, message: '请输入标签名称' },
              { min: 1, max: 20, message: '标签名称长度在1-20个字符之间' }
            ]}
          >
            <Input placeholder="请输入标签名称" />
          </Form.Item>
          
          <Form.Item
            name="description"
            label="标签描述"
            rules={[
              { max: 100, message: '描述不能超过100个字符' }
            ]}
          >
            <Input.TextArea
              placeholder="请输入标签描述（可选）"
              rows={3}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TagList;