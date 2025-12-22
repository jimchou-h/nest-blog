import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { jwtConstants } from './jwt.config';

// 根据实际业务自己定义
interface JwtPayload {
  sub: string | number;
  username: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // 从Bearer Token提取
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // 检查Token过期时间
      ignoreExpiration: false,
      // 使用配置文件中的密钥
      secretOrKey: jwtConstants.secret,
    });
  }

  // 验证方法 - 核心业务逻辑
  // 这里 return 后可以从受保护的路由的请求对象上获取，如：req.user
  validate(payload: JwtPayload) {
    const user = { userId: Number(payload.sub), username: payload.username };
    return user;
  }
}
