import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptor/transform/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 修复跨域问题
  app.enableCors({
    origin: true, // 或指定域名
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: '*',
    credentials: true, // 如果前端带 cookie
  });

  // 全局验证管道配置
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // 去除 DTO 未声明的字段
      forbidNonWhitelisted: true, // 遇到未知字段报错
      transform: true, // 将请求体转换为 DTO 实例
    }),
  );

  // Swagger API文档配置
  const config = new DocumentBuilder()
    .setTitle('NestJS认证系统API')
    .setDescription('用户认证和管理系统的RESTful API接口文档')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: '输入JWT token',
      },
      'JWT-auth', // 安全方案名称
    )
    .build();

  // Swagger API文档配置
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true, // 保持授权状态
    },
  });

  app.useGlobalInterceptors(new TransformInterceptor());

  await app.listen(process.env.PORT ?? 3000);
  console.log(
    `🚀 应用启动成功，访问地址: http://localhost:${process.env.PORT ?? 3000}`,
  );
  console.log(
    `📚 API文档地址: http://localhost:${process.env.PORT ?? 3000}/api`,
  );
}
bootstrap().catch((err) => {
  console.error('❌ 应用启动失败：', err);
  process.exit(1); // 退出进程，防止服务僵尸状态
});
