import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../../api/modules/auth';
import './login-page.css';

const { Title, Text } = Typography;

interface FormValues {
  username: string;
  email?: string;
  password: string;
  confirmPassword?: string;
}

const LoginPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [loginLoading, setLoginLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);

  const onFinish = async (values: FormValues) => {
    console.log('提交表单:', values);
    
    if (isLogin) {
      // 登录请求
      setLoginLoading(true);
      try {
        const result = await authApi.login({
          username: values.username,
          password: values.password,
        });
        message.success('登录成功！');
        // 存储 token
        localStorage.setItem('token', result.token);
        // 跳转到首页
        navigate('/articles');
      } catch (error: any) {
        message.error(error.message || '登录失败');
      } finally {
        setLoginLoading(false);
      }
    } else {
      // 注册请求
      if (values.password !== values.confirmPassword) {
        message.error('两次输入的密码不一致！');
        return;
      }
      
      setRegisterLoading(true);
      try {
        await authApi.register({
          username: values.username,
          email: values.email!,
          password: values.password,
        });
        message.success('注册成功！');
        // 注册成功后切换到登录模式
        setIsLogin(true);
        form.resetFields();
      } catch (error: any) {
        message.error(error.message || '注册失败');
      } finally {
        setRegisterLoading(false);
      }
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    form.resetFields();
  };

  return (
    <div className="login-container">
      <Card className="login-card" bordered={false}>
        <div className="login-header">
          <Title level={2} className="login-title">
            博客管理系统
          </Title>
          <Text type="secondary" className="login-subtitle">
            欢迎回来，请{isLogin ? '登录' : '注册'}您的账户
          </Text>
        </div>

        <Form
          form={form}
          name="login-form"
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          {!isLogin && (
            <Form.Item
              name="email"
              label="邮箱"
              rules={[
                { required: !isLogin, message: '请输入邮箱地址！' },
                { type: 'email', message: '请输入有效的邮箱地址！' }
              ]}
            >
              <Input
                prefix={<MailOutlined />}
                placeholder="请输入邮箱地址"
              />
            </Form.Item>
          )}
          
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名！' }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="请输入用户名"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: true, message: '请输入密码！' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="请输入密码"
            />
          </Form.Item>

          {!isLogin && (
            <Form.Item
              name="confirmPassword"
              label="确认密码"
              dependencies={['password']}
              rules={[
                { required: !isLogin, message: '请确认密码！' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('两次输入的密码不一致！'));
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="请再次输入密码"
              />
            </Form.Item>
          )}

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              className="login-button"
              loading={isLogin ? loginLoading : registerLoading}
              block
            >
              {isLogin ? '登录' : '注册'}
            </Button>
          </Form.Item>
        </Form>

        <div className="login-footer">
          <div style={{ textAlign: 'center' }}>
            <Text type="secondary">
              {isLogin ? '还没有账户？' : '已有账户？'}
            </Text>
            <Button
              type="link"
              onClick={toggleMode}
              style={{ padding: '0 4px' }}
            >
              {isLogin ? '立即注册' : '立即登录'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;