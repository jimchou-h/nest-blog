import React, { useState, useEffect } from "react";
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
  Tag,
  Typography,
  Select,
  InputNumber,
  Badge,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  FolderOutlined,
  TagsOutlined,
} from "@ant-design/icons";
import { categoryApi } from "../../api/modules/category";
import type { Category } from "../../api/modules/category";

const { Text } = Typography;

interface CategoryFormValues {
  name: string;
  description?: string;
  sort?: number;
  parentId?: number | null;
}

const CategoryList: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [form] = Form.useForm();

  // 获取分类列表（树形结构）
  const fetchCategories = async () => {
    setLoading(true);
    try {
      const categoriesData = await categoryApi.getCategories();
      setCategories(categoriesData || []);
    } catch (error: any) {
      message.error(error.message || '获取分类列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // 处理表单提交
  const handleSubmit = async (values: CategoryFormValues) => {
    try {
      if (editingCategory) {
        // 更新分类
        await categoryApi.updateCategory(editingCategory.id, values);
        message.success("分类更新成功");
      } else {
        // 创建分类
        await categoryApi.createCategory(values);
        message.success("分类创建成功");
      }

      setModalVisible(false);
      form.resetFields();
      setEditingCategory(null);
      fetchCategories();
    } catch (error: any) {
      message.error(error.message || "操作失败");
    }
  };

  // 删除分类
  const handleDelete = async (id: number) => {
    try {
      await categoryApi.deleteCategory(id);
      message.success("分类删除成功");
      fetchCategories();
    } catch (error: any) {
      message.error(error.message || "删除失败");
    }
  };

  // 打开编辑模态框
  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    form.setFieldsValue({
      name: category.name,
      description: category.description || "",
      sort: category.sort || 0,
      parentId: category.parentId || null,
    });
    setModalVisible(true);
  };

  // 打开创建模态框
  const openCreateModal = () => {
    setEditingCategory(null);
    form.resetFields();
    setModalVisible(true);
  };

  // 关闭模态框
  const handleCancel = () => {
    setModalVisible(false);
    setEditingCategory(null);
    form.resetFields();
  };

  // 获取顶级分类列表（用于父级选择）
  const getTopLevelCategories = () => {
    return categories.filter((cat) => !cat.parentId);
  };

  // 表格列定义
  const columns: ColumnsType<Category> = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 80,
      align: "center" as const,
      render: (id: number) => (
        <span style={{ color: "#666", fontWeight: "500" }}>{id}</span>
      ),
    },
    {
      title: "分类名称",
      dataIndex: "name",
      key: "name",
      fixed: "left" as const,
      width: 250,
      render: (text: string, record: Category) => (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <FolderOutlined style={{
            color: record.parentId ? "#52c41a" : "#1890ff",
            fontSize: "16px"
          }} />
          <Text strong style={{ fontSize: "14px" }}>
            {text}
          </Text>
          {record.children && record.children.length > 0 && (
            <Badge
              count={record.children.length}
              size="small"
              style={{ backgroundColor: "#faad14" }}
            />
          )}
        </div>
      ),
    },
    {
      title: "父级分类",
      dataIndex: "parent",
      key: "parent",
      width: 120,
      render: (parent: Category | null) =>
        parent ? (
          <Tag color="green" style={{ margin: 0 }}>
            {parent.name}
          </Tag>
        ) : (
          <Tag color="default" style={{ margin: 0 }}>
            顶级分类
          </Tag>
        ),
    },
    {
      title: "排序",
      dataIndex: "sort",
      key: "sort",
      width: 80,
      align: "center" as const,
      render: (sort: number) => (
        <Tag
          color={sort > 0 ? "blue" : "default"}
          style={{ margin: 0, minWidth: "40px", textAlign: "center" }}
        >
          {sort || 0}
        </Tag>
      ),
    },
    {
      title: "描述",
      dataIndex: "description",
      key: "description",
      width: 200,
      ellipsis: true,
      render: (description: string) => (
        <span style={{ color: description ? "#000" : "#999" }}>
          {description || "暂无描述"}
        </span>
      ),
    },
    {
      title: "文章数量",
      dataIndex: "articleCount",
      key: "articleCount",
      width: 100,
      align: "center" as const,
      render: (count: number) => (
        <Tag
          color={count > 0 ? "blue" : "default"}
          style={{
            margin: 0,
            minWidth: "50px",
            textAlign: "center",
            fontWeight: "bold",
          }}
        >
          {count || 0}
        </Tag>
      ),
    },
    {
      title: "创建时间",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 160,
      render: (date: string) => (
        <span style={{ color: "#666", fontSize: "12px" }}>
          {date ? new Date(date).toLocaleString() : "-"}
        </span>
      ),
    },
    {
      title: "操作",
      key: "action",
      width: 120,
      fixed: "right" as const,
      align: "center" as const,
      render: (_: any, record: Category) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
            style={{ padding: "4px 8px", fontSize: "12px" }}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个分类吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              style={{ padding: "4px 8px", fontSize: "12px" }}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: "24px" }}>
      <Card
        title={
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <TagsOutlined style={{ fontSize: "18px", color: "#1890ff" }} />
            <span style={{ fontSize: "16px", fontWeight: "600" }}>
              分类管理
            </span>
          </div>
        }
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={openCreateModal}
            size="middle"
          >
            新建分类
          </Button>
        }
        styles={{
          body: {
            padding: "16px",
          },
        }}
      >
        <Table
          columns={columns}
          dataSource={categories}
          rowKey="id"
          loading={loading}
          pagination={false}
          scroll={{ x: 1200 }}
          style={{
            borderRadius: "8px",
            overflow: "hidden",
            border: "1px solid #f0f0f0",
          }}
          indentSize={20}
          expandable={{
            childrenColumnName: "children",
            defaultExpandAllRows: true,
          }}
          size="middle"
        />
      </Card>

      {/* 创建/编辑分类模态框 */}
      <Modal
        title={editingCategory ? "编辑分类" : "新建分类"}
        open={modalVisible}
        onCancel={handleCancel}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item label="父级分类" name="parentId">
            <Select placeholder="选择父级分类（不选则为顶级分类）" allowClear>
              <Select.Option value={null}>顶级分类</Select.Option>
              {getTopLevelCategories().map((cat) => (
                <Select.Option key={cat.id} value={cat.id}>
                  {cat.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="分类名称"
            name="name"
            rules={[
              { required: true, message: "请输入分类名称" },
              { min: 2, max: 20, message: "分类名称长度应在2-20个字符之间" },
            ]}
          >
            <Input placeholder="请输入分类名称" />
          </Form.Item>

          <Form.Item
            label="排序权重"
            name="sort"
            tooltip="数值越大越靠前，默认0"
          >
            <InputNumber
              min={0}
              max={999}
              placeholder="请输入排序权重"
              style={{ width: "100%" }}
            />
          </Form.Item>

          <Form.Item
            label="分类描述"
            name="description"
            rules={[{ max: 200, message: "描述不能超过200个字符" }]}
          >
            <Input.TextArea placeholder="请输入分类描述（可选）" rows={4} />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: "right" }}>
            <Space>
              <Button onClick={handleCancel}>取消</Button>
              <Button type="primary" htmlType="submit">
                {editingCategory ? "更新" : "创建"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CategoryList;
