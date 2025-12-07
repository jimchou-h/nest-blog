import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  // 生成 JWT token
  async generateToken(payload: any): Promise<string> {
    return this.jwtService.signAsync(payload);
  }

  // 校验 JWT token
  async verifyToken(token: string): Promise<any> {
    return this.jwtService.verifyAsync(token);
  }
}
