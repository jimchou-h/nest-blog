import { ApiProperty } from '@nestjs/swagger';

/**
 * 用户信息数据传输对象
 */
export class UserInfoDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  id: number;

  @ApiProperty({ description: '用户名', example: 'testuser' })
  username: string;

  @ApiProperty({ description: '邮箱地址', example: 'test@example.com' })
  email: string;
}

/**
 * 登录响应数据传输对象
 */
export class LoginResponseDto {
  @ApiProperty({ description: '响应消息', example: '登录成功' })
  message: string;

  @ApiProperty({
    description: 'JWT访问令牌',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  token: string;

  @ApiProperty({ description: '用户信息', type: UserInfoDto })
  user: UserInfoDto;
}
