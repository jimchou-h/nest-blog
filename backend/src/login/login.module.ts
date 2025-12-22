import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { LoginService } from './login.service';
import { LoginController } from './login.controller';
import { User } from '../user/entities/user.entity';
import { AuthService } from '../auth/auth.service';
import { JwtStrategy } from '../auth/jwt.strategy';
import { jwtConstants } from '../auth/jwt.config';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    // 注册 Passport 模块和 JwtStrategy
    PassportModule,
    // 导入 JWT 模块
    JwtModule.register({
      secret: jwtConstants.secret,
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [LoginController],
  providers: [LoginService, AuthService, JwtStrategy],
})
export class LoginModule {}
