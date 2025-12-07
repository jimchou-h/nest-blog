// 从 @nestjs/common 导入所需的装饰器和接口
import {
  Injectable, // 可注入装饰器，用于标记类可以依赖注入
  NestInterceptor, // NestInterceptor 接口，定义拦截器的规范
  ExecutionContext, // 提供对请求上下文的访问
  CallHandler, // 用于处理调用并返回 Observable
} from '@nestjs/common';

// 从 rxjs 导入 Observable 类
import { Observable } from 'rxjs';

// 从 rxjs/operators 导入 map 操作符，用于处理 Observable 数据流
import { map } from 'rxjs/operators';

// 定义通用响应接口，数据类型是泛型 T
export interface Response<T> {
  data: T; // 响应数据
}

// 使用 @Injectable() 装饰器标记该类为可注入，以便进行依赖注入
@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, Response<T>>
{
  // 实现 intercept 方法，这是 NestInterceptor 接口的方法
  // context: ExecutionContext 允许访问当前执行上下文（如请求信息）
  // next: CallHandler 用于处理下一个请求并返回数据流
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    // 调用 next.handle() 来处理请求并返回 Observable 数据流
    return next.handle().pipe(
      // 使用 map 操作符转换数据流中的数据
      map((data: T) => ({
        code: 200, // 返回状态码
        data, // 响应的数据（即处理后的结果）
        describe: '请求成功', // 描述信息
      })),
    );
  }
}
