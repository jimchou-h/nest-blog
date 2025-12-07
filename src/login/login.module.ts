import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { LoginService } from './login.service';
import { LoginController } from './login.controller';
import { User } from '../user/entities/user.entity';
import { AuthService } from '../auth/auth.service';
import { JwtStrategy } from '../auth/jwt.strategy';
import { jwtConstants } from '../auth/jwt.config';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),

    // 注入 JWT 模块并配置密钥
    JwtModule.register({
      secret: jwtConstants.secret,
      signOptions: { expiresIn: '1d' }, // 直接使用字符串值
    }),

    // 注册 Passport 模块和 JwtStrategy
    PassportModule,
  ],
  controllers: [LoginController],
  providers: [LoginService, AuthService, JwtStrategy],
})
export class LoginModule {}
