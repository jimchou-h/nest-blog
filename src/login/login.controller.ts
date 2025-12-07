import {
  Controller,
  Post,
  Body,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { LoginService } from './login.service';
import { AuthService } from '../auth/auth.service';
import { CreateLoginDto } from './dto/create-login.dto';
import { LoginRequestDto } from './dto/login-request.dto';
import { LoginResponseDto } from './dto/login-response.dto';

@ApiTags('登录模块')
@ApiBearerAuth('JWT-auth')
@Controller('auth')
@UsePipes(new ValidationPipe())
export class LoginController {
  constructor(
    private readonly loginService: LoginService,
    private readonly authService: AuthService,
  ) {}

  @Post('register')
  @ApiOperation({
    summary: '注册接口',
    description: '用户进行注册接口',
  })
  @ApiBody({ type: CreateLoginDto })
  @ApiResponse({ status: 200, description: '用户注册成功', type: Object })
  @ApiResponse({ status: 400, description: '参数缺失', type: Object })
  @ApiResponse({ status: 409, description: '用户名或邮箱已存在' })
  async register(@Body() createLoginDto: CreateLoginDto) {
    return await this.loginService.create(createLoginDto);
  }

  @Post('login')
  @ApiOperation({
    summary: '登录接口',
    description: '用户进行登录接口',
  })
  @ApiBody({ type: LoginResponseDto })
  @ApiResponse({ status: 200, description: '用户登录成功', type: Object })
  @ApiResponse({ status: 404, description: '用户名 test12 不存在' })
  async login(@Body() loginDto: LoginRequestDto): Promise<LoginResponseDto> {
    const user = await this.loginService.validateUser(
      loginDto.username,
      loginDto.password,
    );
    // 生成JWT token
    const payload = { sub: user.id, username: user.username };
    const token = await this.authService.generateToken(payload);
    return {
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    };
  }
}
